"use client";

import { useState, useEffect } from "react";
import { seedCompanies } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Download, List as ListIcon, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ListsPage() {
    const router = useRouter();
    const [lists, setLists] = useState<{ [key: string]: string[] }>({});

    useEffect(() => {
        const saved = localStorage.getItem("saved_lists");
        if (saved) {
            setLists(JSON.parse(saved));
        }
    }, []);

    const handleCreateList = () => {
        const name = prompt("Enter new list name:");
        if (!name || lists[name]) return;
        const newLists = { ...lists, [name]: [] };
        setLists(newLists);
        localStorage.setItem("saved_lists", JSON.stringify(newLists));
    };

    const handleDeleteList = (name: string) => {
        if (!confirm(`Are you sure you want to delete the list "${name}"?`)) return;
        const newLists = { ...lists };
        delete newLists[name];
        setLists(newLists);
        localStorage.setItem("saved_lists", JSON.stringify(newLists));
    };

    const handleRemoveCompany = (listName: string, companyId: string) => {
        const newLists = { ...lists, [listName]: lists[listName].filter(id => id !== companyId) };
        setLists(newLists);
        localStorage.setItem("saved_lists", JSON.stringify(newLists));
    };

    const handleExportCSV = (listName: string) => {
        const ids = lists[listName];
        const companies = seedCompanies.filter(c => ids.includes(c.id));
        const header = "Name,Website,Sector,Stage,Geography\n";
        const csv = companies.map(c => `"${c.name}","${c.website}","${c.sector}","${c.stage}","${c.geography}"`).join("\n");
        const blob = new Blob([header + csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${listName.replace(/\s+/g, '_')}_export.csv`;
        a.click();
    };

    const handleExportJSON = (listName: string) => {
        const ids = lists[listName];
        const companies = seedCompanies.filter(c => ids.includes(c.id));
        const blob = new Blob([JSON.stringify(companies, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${listName.replace(/\s+/g, '_')}_export.json`;
        a.click();
    };

    return (
        <div className="space-y-6 py-6 pb-24">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">My Lists</h1>
                    <p className="text-muted-foreground mt-1">Manage and export your saved company lists.</p>
                </div>
                <Button onClick={handleCreateList}>
                    <ListIcon className="mr-2 h-4 w-4" /> Create New List
                </Button>
            </div>

            {Object.keys(lists).length === 0 ? (
                <div className="rounded-xl border border-dashed p-12 text-center bg-muted/5 flex flex-col items-center justify-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <ListIcon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold">No lists created yet</h3>
                        <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
                            Create a list here or save companies to a new list straight from their profile.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Object.entries(lists).map(([listName, companyIds]) => {
                        const listCompanies = seedCompanies.filter(c => companyIds.includes(c.id));

                        return (
                            <Card key={listName} className="border shadow-sm flex flex-col h-full bg-card/50">
                                <CardHeader className="pb-3 border-b bg-muted/20">
                                    <CardTitle className="flex justify-between items-center text-lg">
                                        <span className="truncate">{listName}</span>
                                        <Badge variant="secondary" className="bg-primary/10 text-primary font-bold">{companyIds.length}</Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 flex-1 flex flex-col">
                                    {companyIds.length === 0 ? (
                                        <p className="text-sm text-muted-foreground flex-1 flex items-center justify-center min-h-[100px]">This list is empty.</p>
                                    ) : (
                                        <div className="space-y-3 flex-1">
                                            {listCompanies.slice(0, 4).map(company => (
                                                <div key={company.id} className="flex justify-between items-center border-b border-border/50 pb-2 last:border-0 last:pb-0">
                                                    <div className="flex flex-col overflow-hidden mr-2">
                                                        <Link href={`/companies/${company.id}`} className="font-medium text-sm hover:text-primary transition-colors truncate">
                                                            {company.name}
                                                        </Link>
                                                        <span className="text-xs text-muted-foreground truncate">{company.sector}</span>
                                                    </div>
                                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive" onClick={() => handleRemoveCompany(listName, company.id)}>
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            ))}
                                            {listCompanies.length > 4 && (
                                                <p className="text-xs text-muted-foreground text-center pt-2">
                                                    + {listCompanies.length - 4} more companies
                                                </p>
                                            )}
                                        </div>
                                    )}
                                    <div className="pt-4 mt-auto space-y-2 border-t mt-4">
                                        <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => router.push('/companies')}>
                                            <Plus className="mr-1.5 h-3 w-3" /> Add Companies
                                        </Button>
                                        <div className="flex gap-2">
                                            <Button variant="secondary" size="sm" className="flex-1 text-xs" onClick={() => handleExportCSV(listName)} disabled={companyIds.length === 0}>
                                                <Download className="mr-1.5 h-3 w-3" /> CSV
                                            </Button>
                                            <Button variant="secondary" size="sm" className="flex-1 text-xs" onClick={() => handleExportJSON(listName)} disabled={companyIds.length === 0}>
                                                <Download className="mr-1.5 h-3 w-3" /> JSON
                                            </Button>
                                        </div>
                                        <Button variant="ghost" size="sm" className="w-full text-xs text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteList(listName)}>
                                            <Trash2 className="mr-1.5 h-3 w-3" /> Delete List
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
