"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function GlobalSearch() {
    const [query, setQuery] = useState("");
    const router = useRouter();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            localStorage.setItem("global_search", query);
            // Dispatch a custom event so CompaniesTable can update if it's already mounted
            window.dispatchEvent(new CustomEvent("scoutstack-global-search", { detail: query }));
            router.push(`/companies`);
            setQuery("");
        }
    };

    return (
        <form onSubmit={handleSearch} className="w-full max-w-sm flex items-center relative">
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Global search companies..."
                className="w-full h-9 rounded-md border border-border/50 bg-background/50 pl-10 pr-4 text-sm shadow-sm transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/50 focus-visible:bg-background placeholder:text-muted-foreground"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        </form>
    );
}
