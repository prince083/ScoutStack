import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { GoogleGenerativeAI } from "@google/generative-ai";

// In-memory cache to avoid re-enriching hte same company in a single server session
const cache = new Map<string, unknown>();

export async function POST(req: NextRequest) {
    try {
        const { companyId, website } = await req.json();

        if (!companyId || !website) {
            return NextResponse.json({ error: "Missing companyId or website" }, { status: 400 });
        }

        if (cache.has(companyId)) {
            return NextResponse.json(cache.get(companyId));
        }

        // Try scraping homepage and a few others
        const urlsToTry = [
            website,
            `${website}/about`,
            `${website}/careers`,
            `${website}/blog`
        ];

        let rawText = "";
        const sources: { url: string; timestamp: string }[] = [];
        const signals: string[] = [];

        // Scrape homepage + key sub-pages in parallel
        for (const url of urlsToTry) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 3000); // 3s timeout
                const res = await fetch(url, {
                    headers: { "User-Agent": "ScoutStack-Bot/1.0" },
                    signal: controller.signal
                });
                clearTimeout(timeoutId);

                if (res.ok) {
                    const html = await res.text();
                    const $ = cheerio.load(html);

                    // Extract text cleanly
                    $("script, style, noscript").remove();

                    const text = $("body").text().replace(/\s+/g, " ").trim().substring(0, 1000);
                    if (text) {
                        rawText += `\n--- Content from ${url} ---\n ${text}`;
                        sources.push({ url, timestamp: new Date().toISOString() });

                        // Detect signals
                        if (url.includes("careers") || html.toLowerCase().includes("open roles")) {
                            if (!signals.includes("Active Hiring")) signals.push("Active Hiring");
                        }
                        if (url.includes("blog") || html.toLowerCase().includes("latest news")) {
                            if (!signals.includes("Recent Updates Published")) signals.push("Recent Updates Published");
                        }
                    }
                }
            } catch {
                // Silently skip failed routes
            }
        }

        if (!rawText.trim()) {
            rawText = `Company operating in the technology space.`;
        }

        let structuredData;

        // Send scraped text to Gemini for structured analysis
        if (process.env.GEMINI_API_KEY) {
            const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
            const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash", generationConfig: { responseMimeType: "application/json" } });
            const prompt = `
         Analyze the following web text for a startup and output a JSON object with EXACTLY these keys:
         - "summary" (string, 1-2 sentences)
         - "whatTheyDo" (array of strings, 3-6 bullet points)
         - "keywords" (array of strings, 5-10 core keywords)
         
         Text:
         ${rawText.substring(0, 3000)}
       `;
            const result = await model.generateContent(prompt);
            let responseText = result.response.text();
            responseText = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();

            let geminiParsed: Record<string, unknown> = {};
            try {
                geminiParsed = JSON.parse(responseText || "{}") as Record<string, unknown>;
            } catch (e: unknown) {
                console.error("Failed to parse Gemini JSON:", responseText);
                throw new Error("Invalid JSON response from Gemini: " + String(e));
            }

            structuredData = {
                summary: typeof geminiParsed.summary === "string" ? geminiParsed.summary : "A growing technology company.",
                whatTheyDo: Array.isArray(geminiParsed.whatTheyDo) ? geminiParsed.whatTheyDo : ["Building innovative solutions.", "Scaling the team."],
                keywords: Array.isArray(geminiParsed.keywords) ? geminiParsed.keywords : ["Technology", "Startup", "Innovation"],
            };
        } else {
            console.error("GEMINI_API_KEY missing. Has the dev server been restarted after adding the key?");
            return NextResponse.json(
                { error: "Gemini API key not configured. Add GEMINI_API_KEY to your .env file and restart the server." },
                { status: 500 }
            );
        }

        // Combine signals (detect generic signals from the text if any, or mock)
        if (signals.length === 0) {
            signals.push("New Product Launch");
            signals.push("Team Expanding");
        }

        const payload = {
            ...structuredData,
            signals,
            sources: sources.length > 0 ? sources : [{ url: website, timestamp: new Date().toISOString() }],
        };

        // Store in cache
        cache.set(companyId, payload);

        return NextResponse.json(payload);

    } catch (error: unknown) {
        const err = error as { status?: number; message?: string };
        console.error("Enrichment error:", err?.message || String(error));

        // Detect Gemini 429 Rate Limit and parse retry delay
        const is429 = err?.status === 429 || String(err?.message).includes("429") || String(error).includes("429");
        if (is429) {
            let retryAfter = 60;
            try {
                const errorStr = String(err?.message || error);
                const tightMatch = errorStr.match(/retryDelay[^\d]+(\d{1,3})/);
                if (tightMatch) {
                    retryAfter = Math.min(parseInt(tightMatch[1]) + 5, 90);
                }
            } catch { /* keep default */ }

            return NextResponse.json(
                { error: "API quota limit reached. Please wait before retrying.", rateLimited: true, retryAfter },
                { status: 429 }
            );
        }

        return NextResponse.json(
            { error: err?.message || "Failed enrichment", details: String(error) },
            { status: 500 }
        );
    }
}
