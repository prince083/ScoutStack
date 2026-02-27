"use client";

import { useState, useEffect } from "react";
import { SavedSearch } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trash2, Search as SearchIcon, Play, Briefcase, Activity, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SavedSearchesPage() {
    const router = useRouter();
    const [searches, setSearches] = useState<SavedSearch[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem("saved_searches");
        if (stored) {
            setSearches(JSON.parse(stored));
        }
    }, []);

    const handleDelete = (id: string) => {
        if (!confirm("Delete this saved search?")) return;
        const newSearches = searches.filter(s => s.id !== id);
        setSearches(newSearches);
        localStorage.setItem("saved_searches", JSON.stringify(newSearches));
    };

    const handleRunSearch = (search: SavedSearch) => {
        // In a real app we might pass state via URL params.
        // Here we'll just redirect to companies and let the user know it's a mock.
        // Example: router.push(`/companies?q=${search.query}&sector=${search.sector}...`)
        alert(`Re-running search:\nQuery: ${search.query || 'None'}\nSector: ${search.sector}\nStage: ${search.stage}\nGeography: ${search.geography}`);
        router.push('/companies');
    };

    return (
        <div className="space-y-6 py-6 pb-24">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Saved Searches</h1>
                    <p className="text-muted-foreground mt-1">Quickly access your frequent sourcing filters.</p>
                </div>
            </div>

            {searches.length === 0 ? (
                <div className="rounded-xl border border-dashed p-12 text-center bg-muted/5 flex flex-col items-center justify-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <SearchIcon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold">No saved searches</h3>
                        <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
                            Go to the Companies dashboard, configure your filters, and click &quot;Save Search&quot;.
                        </p>
                    </div>
                    <Button onClick={() => router.push('/companies')} variant="secondary" className="mt-2 text-sm">
                        Go to Companies
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {searches.map((search) => (
                        <Card key={search.id} className="border shadow-sm flex flex-col h-full bg-card/50">
                            <CardHeader className="pb-3 border-b bg-muted/20">
                                <CardTitle className="flex justify-between items-center text-lg">
                                    <span className="truncate">{search.name}</span>
                                    <SearchIcon className="h-4 w-4 text-muted-foreground" />
                                </CardTitle>
                                <CardDescription>
                                    {search.query ? `Query: "${search.query}"` : "No text query"}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="pt-4 flex-1 flex flex-col gap-4">
                                <div className="grid grid-cols-2 gap-3 flex-1 text-sm">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold flex items-center gap-1.5"><Briefcase className="h-3 w-3" /> Sector</p>
                                        <Badge variant="outline" className="font-medium bg-background">{search.sector === 'all' ? 'All' : search.sector}</Badge>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold flex items-center gap-1.5"><Activity className="h-3 w-3" /> Stage</p>
                                        <Badge variant="outline" className="font-medium bg-background">{search.stage === 'all' ? 'All' : search.stage}</Badge>
                                    </div>
                                    <div className="space-y-1 col-span-2">
                                        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold flex items-center gap-1.5"><MapPin className="h-3 w-3" /> Geography</p>
                                        <Badge variant="outline" className="font-medium bg-background">{search.geography === 'all' ? 'All' : search.geography}</Badge>
                                    </div>
                                </div>

                                <div className="pt-4 border-t flex gap-2 w-full mt-auto">
                                    <Button className="flex-1 text-xs" size="sm" onClick={() => handleRunSearch(search)}>
                                        <Play className="h-3 w-3 mr-1.5" /> Re-run Search
                                    </Button>
                                    <Button variant="outline" size="sm" className="w-9 px-0 text-destructive hover:text-destructive shrink-0" onClick={() => handleDelete(search.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
