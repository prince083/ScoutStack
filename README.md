# 🔭 ScoutStack

> **AI-Powered VC Sourcing Intelligence Platform**

ScoutStack helps venture capital analysts discover, track, and deeply understand startup companies using real-time web scraping and Google Gemini AI enrichment — all from a clean, modern dashboard.

---

## 📸 Overview

ScoutStack is a full-stack web application built for VC sourcing workflows. It allows analysts to:

- Manage a **pipeline of startup companies**
- Automatically **enrich company profiles** by scraping their live websites
- Use **Google Gemini AI** to generate structured intelligence (summary, key activities, keywords, growth signals)
- **Search, filter, and organize** companies by sector, stage, and geography
- Take **internal notes** and save companies to **custom lists**

---

## ✨ Features

### 📋 Company Dashboard
- Full-featured table of all tracked startups
- **Instant search** by company name or domain
- **Filter by** Sector, Stage, and Geography
- **Sort** by company name (ascending / descending)
- **Pagination** — 10 companies per page
- **Save Search** — bookmark your current filter state

### ➕ Add Company
- Add any company manually via a dialog form
- Fields: **Name**, **Website URL**, **Sector**, **Stage** (dropdown), **Geography / HQ**
- Data is persisted locally via `localStorage`

### ✏️ Edit Company
- Hover over any row → click the **pencil icon**
- Edit Sector, Stage, Geography on the fly
- Changes sync instantly and persist to `localStorage`

### 🗑️ Delete Company
- Hover over any row → click the **trash icon**
- One-click removal from both the table and local storage

### 🏢 Company Profile Page
- Detailed view for each company
- Shows Sector, Stage, Geography in an overview card
- **Internal Notes** — write and auto-save notes per company
- **Save to List** — add the company to a named list
- **Signals Timeline** — real activity signals detected from the web
- **AI Enrichment Panel** — powered by Gemini AI

### 🤖 AI Enrichment (Gemini 2.0 Flash)
When you click **"Enrich Profile"** on a company:
1. The backend **scrapes** the company's homepage, `/about`, `/careers`, and `/blog`
2. Extracted text is sent to **Google Gemini 2.0 Flash**
3. Gemini returns a structured JSON with:
   - **Summary** — 1-2 sentence description of the company
   - **What They Do** — 3-6 bullet points of key activities
   - **Keywords** — 5-10 core industry keywords
   - **Growth Signals** — detected signals like "Active Hiring", "Recent Updates"
4. Results are **cached in-memory** for the session (no repeated API calls)

### ⚡ Smart Rate Limit Handling
- If the Gemini free-tier quota is hit, the UI shows:
  - 🟡 **Amber warning banner** with a clear explanation
  - **Live countdown timer** (e.g. `45s → 44s → 43s...`) with a progress bar
  - The **Enrich button** auto-disables and shows `"Wait 45s..."`
  - Once the countdown reaches 0, everything re-enables automatically

### 🔍 Global Search
- Search bar in the header syncs with the Companies table on navigation

### 🗂️ My Lists & Saved Searches
- Organize companies into **named lists**
- Save your current search/filter as a **named saved search**

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 14](https://nextjs.org/) (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + [shadcn/ui](https://ui.shadcn.com/) |
| AI Model | Google Gemini 2.0 Flash (`@google/generative-ai`) |
| Web Scraping | [Cheerio](https://cheerio.js.org/) (server-side HTML parser) |
| Persistence | Browser `localStorage` (client-side) |
| Icons | [Lucide React](https://lucide.dev/) |

---

## 📁 Project Structure

```
scoutstack/
├── app/
│   ├── api/
│   │   └── enrich/
│   │       └── route.ts        # Gemini AI + web scraper backend API
│   ├── companies/
│   │   ├── page.tsx            # Companies dashboard page
│   │   └── [id]/
│   │       └── page.tsx        # Individual company profile page
│   ├── lists/
│   │   └── page.tsx            # My Lists page
│   ├── saved/
│   │   └── page.tsx            # Saved Searches page
│   ├── globals.css             # Global styles + design tokens
│   └── layout.tsx              # Root layout (sidebar + header)
│
├── components/
│   ├── CompaniesTable.tsx      # Main company dashboard table
│   ├── CompanyProfile.tsx      # Company profile with enrichment UI
│   ├── GlobalSearch.tsx        # Header search bar
│   └── Sidebar.tsx             # Navigation sidebar
│
├── lib/
│   └── data.ts                 # Seed data (empty — all data from localStorage)
│
├── types/
│   └── index.ts                # TypeScript type definitions
│
├── .env                        # API keys (not committed to git)
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- A **Google Gemini API Key** — get one free at [Google AI Studio](https://aistudio.google.com/app/apikey)

---

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd scoutstack
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

> ⚠️ **Important:** You must restart the dev server after adding this key for Next.js to read it.

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔄 How It Works — Full Workflow

```
User adds a company (name + URL + sector + stage + geography)
          ↓
Company is saved to localStorage
          ↓
User opens the Company Profile page
          ↓
User clicks "Enrich Profile"
          ↓
Backend (Next.js API Route) fetches the company's website
          - Scrapes: homepage, /about, /careers, /blog
          - Uses Cheerio to extract clean body text
          - Detects signals (hiring pages, blog/news indicators)
          ↓
Scraped text is sent to Google Gemini 2.0 Flash
          ↓
Gemini returns structured JSON:
  • summary
  • whatTheyDo (bullet points)
  • keywords
          ↓
UI renders the enrichment cards in the company profile
Result is cached — no repeat API calls for the same company
```

---

## ⚙️ API Reference

### `POST /api/enrich`

Enriches a company profile using real web data and Gemini AI.

**Request Body:**
```json
{
  "companyId": "c_1234567890",
  "website": "https://example.com"
}
```

**Success Response (`200`):**
```json
{
  "summary": "Example Inc. builds AI-powered tools for enterprise teams.",
  "whatTheyDo": [
    "Automates data workflows",
    "Provides real-time analytics dashboards"
  ],
  "keywords": ["AI", "SaaS", "Enterprise", "Analytics"],
  "signals": ["Active Hiring", "Recent Updates Published"],
  "sources": [
    { "url": "https://example.com", "timestamp": "2026-02-28T00:00:00Z" }
  ]
}
```

**Rate Limited Response (`429`):**
```json
{
  "error": "API quota limit reached. Please wait before retrying.",
  "rateLimited": true,
  "retryAfter": 45
}
```

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | ✅ Yes | Your Google Gemini API key from [AI Studio](https://aistudio.google.com/) |

---

## 📝 Notes

- All company data is stored in the **browser's `localStorage`** — no database required.
- Enriched profiles are **cached in server memory** for the duration of the server session. Restarting the server clears the cache.
- The Gemini **free tier** has a rate limit (~15 RPM). The UI automatically shows a countdown timer when the limit is hit.
- The scraper respects a **3-second timeout** per URL — if a site is unreachable, it is silently skipped.

---

## 🧑‍💻 Built With

This project was built as part of a college techfest VC sourcing assignment, designed to demonstrate a real-world AI-powered analyst workflow using modern web technologies.

---

## 📄 License

MIT License — feel free to fork and build upon this project.
