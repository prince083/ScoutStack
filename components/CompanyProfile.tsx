"use client";

import { useState, useEffect } from "react";
import { Company, EnrichmentData } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ExternalLink, Briefcase, Globe2, Activity, MapPin, Sparkles, AlertCircle, BookmarkPlus, Search, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface CompanyProfileProps {
    initialCompany: Company;
}

export function CompanyProfile({ initialCompany }: CompanyProfileProps) {
    const [company, setCompany] = useState<Company>(initialCompany);
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);
    const [enrichmentError, setEnrichmentError] = useState("");
    const [rateLimitCountdown, setRateLimitCountdown] = useState(0);
    const [isRateLimited, setIsRateLimited] = useState(false);

    // Load notes from local storage based on company ID
    useEffect(() => {
        const storedNotes = localStorage.getItem(`notes_${company.id}`);
        if (storedNotes) setNotes(storedNotes);
    }, [company.id]);

    const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setNotes(e.target.value);
        localStorage.setItem(`notes_${company.id}`, e.target.value);
    };

    // Countdown timer effect when rate limited
    useEffect(() => {
        if (rateLimitCountdown <= 0) {
            if (isRateLimited) setIsRateLimited(false);
            return;
        }
        const timer = setTimeout(() => setRateLimitCountdown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [rateLimitCountdown, isRateLimited]);

    const handleEnrich = async () => {
        setLoading(true);
        setEnrichmentError("");
        setIsRateLimited(false);
        try {
            const res = await fetch("/api/enrich", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ companyId: company.id, website: company.website }),
            });

            if (res.status === 429) {
                const errData = await res.json();
                const wait = errData.retryAfter || 60;
                setIsRateLimited(true);
                setRateLimitCountdown(wait);
                setEnrichmentError(`API quota limit hit. Auto-retrying in ${wait}s.`);
                setLoading(false);
                return;
            }

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || "Failed to enrich company data.");
            }

            const data: EnrichmentData = await res.json();
            setCompany((prev) => ({ ...prev, enrichmentData: data }));
        } catch (err: unknown) {
            setEnrichmentError((err as Error).message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveToList = () => {
        // Basic saving logic to LocalStorage for mock simplicity
        const saved = JSON.parse(localStorage.getItem("saved_lists") || "{}");
        const listName = prompt("Enter list name to save to (e.g. My Favorites):", "Favorites");
        if (!listName) return;

        if (!saved[listName]) saved[listName] = [];
        if (!saved[listName].includes(company.id)) {
            saved[listName].push(company.id);
            localStorage.setItem("saved_lists", JSON.stringify(saved));
            alert(`Saved ${company.name} to list: ${listName}`);
        } else {
            alert(`${company.name} is already in ${listName}`);
        }
    };

    const isEnriched = !!company.enrichmentData;

    return (
        <div className="space-y-6 pt-6 pb-24">
            <Link href="/companies" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors w-fit">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Companies
            </Link>
            <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 shadow-md flex items-center justify-center font-bold text-white text-2xl">
                            {company.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{company.name}</h1>
                            <a
                                href={company.website}
                                target="_blank"
                                rel="noreferrer"
                                className="text-muted-foreground flex items-center gap-1 hover:text-primary transition-colors hover:underline text-sm mt-1"
                            >
                                <ExternalLink className="h-3.5 w-3.5" />
                                {new URL(company.website).hostname}
                            </a>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button onClick={handleSaveToList} variant="outline" className="shadow-sm">
                        <BookmarkPlus className="mr-2 h-4 w-4" /> Save to List
                    </Button>
                    {!isEnriched && (
                        <Button onClick={handleEnrich} disabled={loading || rateLimitCountdown > 0} className="bg-primary hover:bg-primary/90 shadow-sm relative overflow-hidden group">
                            <span className={cn("flex items-center", loading && "opacity-0")}>
                                <Sparkles className="mr-2 h-4 w-4 text-purple-300" />
                                {rateLimitCountdown > 0 ? `Wait ${rateLimitCountdown}s...` : "Enrich Profile"}
                            </span>
                            {loading && (
                                <div className="absolute inset-0 flex items-center justify-center space-x-1">
                                    <div className="h-1.5 w-1.5 bg-primary-foreground rounded-full animate-bounce"></div>
                                    <div className="h-1.5 w-1.5 bg-primary-foreground rounded-full animate-bounce delay-75"></div>
                                    <div className="h-1.5 w-1.5 bg-primary-foreground rounded-full animate-bounce delay-150"></div>
                                </div>
                            )}
                        </Button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <Card className="border shadow-sm">
                        <CardHeader className="pb-3 border-b bg-muted/20">
                            <CardTitle className="text-lg flex items-center">
                                <Search className="h-5 w-5 mr-2 text-muted-foreground" /> Overview
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold flex items-center gap-1.5"><Briefcase className="h-3 w-3" /> Sector</p>
                                <p className="font-medium text-foreground">{company.sector}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold flex items-center gap-1.5"><Activity className="h-3 w-3" /> Stage</p>
                                <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 font-semibold">{company.stage}</Badge>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold flex items-center gap-1.5"><MapPin className="h-3 w-3" /> Geography</p>
                                <p className="font-medium text-foreground">{company.geography}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {isRateLimited && rateLimitCountdown > 0 && (
                        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 flex flex-col gap-3">
                            <div className="flex items-center gap-3">
                                <AlertCircle className="h-5 w-5 shrink-0 text-amber-400" />
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-amber-400">⚡ Gemini API Quota Limit Hit</p>
                                    <p className="text-xs text-amber-400/80 mt-0.5">Your free-tier API quota was exhausted. Please wait before retrying.</p>
                                </div>
                                <div className="flex flex-col items-center bg-amber-500/20 rounded-lg px-4 py-2 min-w-[64px]">
                                    <span className="text-2xl font-black text-amber-400 tabular-nums">{rateLimitCountdown}s</span>
                                    <span className="text-[10px] text-amber-400/70 font-semibold uppercase tracking-wider">wait</span>
                                </div>
                            </div>
                            <div className="w-full bg-amber-500/10 rounded-full h-1.5 overflow-hidden">
                                <div
                                    className="h-full bg-amber-400 rounded-full transition-all duration-1000 ease-linear"
                                    style={{ width: `${(rateLimitCountdown / 60) * 100}%` }}
                                />
                            </div>
                        </div>
                    )}
                    {enrichmentError && !isRateLimited && (
                        <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-4 text-destructive flex items-center gap-3">
                            <AlertCircle className="h-5 w-5 shrink-0" />
                            <p className="text-sm font-medium">{enrichmentError}</p>
                        </div>
                    )}

                    {loading ? (
                        <Card className="border shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-pulse" />
                            <CardHeader className="pb-3 border-b bg-muted/10">
                                <Skeleton className="h-6 w-32" />
                            </CardHeader>
                            <CardContent className="pt-4 space-y-6">
                                <div>
                                    <Skeleton className="h-4 w-20 mb-2" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-3/4 mt-2" />
                                </div>
                                <div>
                                    <Skeleton className="h-4 w-24 mb-3" />
                                    <div className="space-y-2">
                                        <Skeleton className="h-4 w-11/12" />
                                        <Skeleton className="h-4 w-full" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ) : isEnriched && company.enrichmentData ? (
                        <Card className="border shadow-sm border-purple-500/20 bg-gradient-to-b from-card to-purple-500/5">
                            <CardHeader className="pb-3 border-b bg-muted/10">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Sparkles className="h-5 w-5 text-purple-400" />
                                    AI Enrichment
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-6">
                                <div>
                                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Summary</h3>
                                    <p className="text-foreground/90 leading-relaxed text-sm">{company.enrichmentData.summary}</p>
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">What they do</h3>
                                    <ul className="grid gap-2 text-sm text-foreground/80 list-disc list-inside">
                                        {company.enrichmentData.whatTheyDo.map((item, i) => (
                                            <li key={i}>{item}</li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="pt-4 border-t border-border/50 grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Keywords</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {company.enrichmentData.keywords.map((kw, i) => (
                                                <Badge key={i} variant="outline" className="bg-background/50 hover:bg-background border-muted-foreground/30 text-xs text-muted-foreground">{kw}</Badge>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Sources</h3>
                                        <div className="space-y-2">
                                            {company.enrichmentData.sources.map((src, i) => (
                                                <div key={i} className="flex justify-between items-center bg-background/50 border border-muted/50 rounded-md p-2 text-xs">
                                                    <a href={src.url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-1.5 truncate max-w-[150px]">
                                                        <Globe2 className="h-3 w-3 shrink-0" />
                                                        {new URL(src.url).pathname !== "/" ? new URL(src.url).pathname : new URL(src.url).hostname}
                                                    </a>
                                                    <span className="text-muted-foreground/60">{src.timestamp}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="rounded-xl border border-dashed p-8 text-center bg-muted/5 flex flex-col items-center justify-center gap-3">
                            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                                <Sparkles className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-base font-semibold">Profile not enriched</h3>
                                <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
                                    Click the Enrich Profile button to automatically fetch and structure data from the company&apos;s website using AI.
                                </p>
                            </div>
                            <Button onClick={handleEnrich} variant="secondary" className="mt-2 text-sm">
                                Enrich Now
                            </Button>
                        </div>
                    )}

                </div>

                <div className="space-y-6">
                    <Card className="border shadow-sm">
                        <CardHeader className="pb-3 border-b bg-muted/20">
                            <CardTitle className="text-base flex items-center justify-between">
                                <span className="flex items-center"><Activity className="h-4 w-4 mr-2 text-muted-foreground" /> Signals Timeline</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4">
                            {isEnriched && company.enrichmentData?.signals.length ? (
                                <div className="space-y-4">
                                    {company.enrichmentData.signals.map((sig, i) => (
                                        <div key={i} className="flex gap-3 relative before:absolute before:inset-y-0 before:left-[11px] before:w-px before:bg-border last:before:hidden">
                                            <div className="h-6 w-6 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shrink-0 z-10">
                                                <Activity className="h-3 w-3 text-purple-400" />
                                            </div>
                                            <div className="pt-0.5">
                                                <p className="text-sm font-medium text-foreground">{sig}</p>
                                                <p className="text-xs text-muted-foreground mt-0.5">Detected • {new Date().toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-6 text-muted-foreground text-sm">
                                    {loading ? "Discovering signals..." : "No recent signals found."}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border shadow-sm bg-card/50">
                        <CardHeader className="pb-3 px-4 border-b">
                            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Internal Notes</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Textarea
                                placeholder="Type your notes here... (auto-saved locally)"
                                className="min-h-[250px] border-0 rounded-none focus-visible:ring-0 resize-none px-4 py-4 bg-transparent text-sm"
                                value={notes}
                                onChange={handleNotesChange}
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
