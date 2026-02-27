"use client";

import { useState, useMemo, useEffect } from "react";
import { Company } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ArrowUpDown, Search, Briefcase, Globe2, ChevronLeft, ChevronRight, Plus, Pencil, Trash2 } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";

interface CompaniesTableProps {
    initialData: Company[];
}

export function CompaniesTable({ initialData }: CompaniesTableProps) {
    const router = useRouter();
    const [companies, setCompanies] = useState<Company[]>(initialData);
    const [search, setSearch] = useState("");
    const [sectorFilter, setSectorFilter] = useState("all");
    const [stageFilter, setStageFilter] = useState("all");
    const [geoFilter, setGeoFilter] = useState("all");
    const [sortField, setSortField] = useState<keyof Company>("name");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [page, setPage] = useState(1);
    const itemsPerPage = 5;

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [newCompanyName, setNewCompanyName] = useState("");
    const [newCompanyUrl, setNewCompanyUrl] = useState("");
    const [newCompanySector, setNewCompanySector] = useState("");
    const [newCompanyStage, setNewCompanyStage] = useState("");
    const [newCompanyGeo, setNewCompanyGeo] = useState("");

    // Edit state
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingCompany, setEditingCompany] = useState<Company | null>(null);
    const [editSector, setEditSector] = useState("");
    const [editStage, setEditStage] = useState("");
    const [editGeo, setEditGeo] = useState("");

    useEffect(() => {
        // Sync with global search if present
        const globalSearch = localStorage.getItem("global_search");
        if (globalSearch) {
            setSearch(globalSearch);
            localStorage.removeItem("global_search");
        }

        const handleCustomSearch = (e: Event) => {
            const customEvent = e as CustomEvent<string>;
            setSearch(customEvent.detail);
        };
        window.addEventListener("scoutstack-global-search", handleCustomSearch);

        // Also load initially saved custom companies
        const addedCompanies = localStorage.getItem("scoutstack_added_companies");
        if (addedCompanies) {
            const parsedAdded = JSON.parse(addedCompanies);
            setCompanies(prev => {
                // To avoid duplicate appends on strict mode renders
                const newAdds = parsedAdded.filter((p: Company) => !prev.find(c => c.id === p.id));
                return [...newAdds, ...prev];
            });
        }

        return () => window.removeEventListener("scoutstack-global-search", handleCustomSearch);
    }, []);

    const sectors = useMemo(() => Array.from(new Set(companies.map(c => c.sector))), [companies]);
    const stages = useMemo(() => Array.from(new Set(companies.map(c => c.stage))), [companies]);
    const geos = useMemo(() => Array.from(new Set(companies.map(c => c.geography))), [companies]);

    const filteredData = useMemo(() => {
        return companies.filter(company => {
            const matchSearch = company.name.toLowerCase().includes(search.toLowerCase()) ||
                company.website.toLowerCase().includes(search.toLowerCase());
            const matchSector = sectorFilter === "all" || company.sector === sectorFilter;
            const matchStage = stageFilter === "all" || company.stage === stageFilter;
            const matchGeo = geoFilter === "all" || company.geography === geoFilter;
            return matchSearch && matchSector && matchStage && matchGeo;
        }).sort((a, b) => {
            const aVal = String(a[sortField]).toLowerCase();
            const bVal = String(b[sortField]).toLowerCase();
            if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
            if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
            return 0;
        });
    }, [companies, search, sectorFilter, stageFilter, geoFilter, sortField, sortOrder]);

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = filteredData.slice((page - 1) * itemsPerPage, page * itemsPerPage);

    const toggleSort = (field: keyof Company) => {
        if (sortField === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortOrder("asc");
        }
    };

    const handleSaveSearch = () => {
        const searchConfig = {
            id: "search_" + Date.now(),
            name: `Search: ${search || "All"}`,
            query: search,
            sector: sectorFilter,
            stage: stageFilter,
            geography: geoFilter
        };
        const saved = JSON.parse(localStorage.getItem("saved_searches") || "[]");
        localStorage.setItem("saved_searches", JSON.stringify([...saved, searchConfig]));
        alert("Search filters saved to /saved!");
    };

    const handleAddCompanySubmit = () => {
        if (!newCompanyName || !newCompanyUrl) return;

        const newCompany: Company = {
            id: "c_" + Date.now(),
            name: newCompanyName,
            website: newCompanyUrl.startsWith("http") ? newCompanyUrl : "https://" + newCompanyUrl,
            sector: newCompanySector || "Unknown",
            stage: (newCompanyStage || "Unknown") as import("@/types").Stage,
            geography: newCompanyGeo || "Unknown"
        };

        setCompanies([newCompany, ...companies]);

        const savedAdded = localStorage.getItem("scoutstack_added_companies");
        const parsedSaved = savedAdded ? JSON.parse(savedAdded) : [];
        localStorage.setItem("scoutstack_added_companies", JSON.stringify([newCompany, ...parsedSaved]));

        setNewCompanyName("");
        setNewCompanyUrl("");
        setNewCompanySector("");
        setNewCompanyStage("");
        setNewCompanyGeo("");
        setIsAddOpen(false);
    };

    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        const updated = companies.filter(c => c.id !== id);
        setCompanies(updated);
        // Update localStorage: only keep user-added ones
        const savedAdded: Company[] = JSON.parse(localStorage.getItem("scoutstack_added_companies") || "[]");
        localStorage.setItem("scoutstack_added_companies", JSON.stringify(savedAdded.filter(c => c.id !== id)));
    };

    const openEdit = (e: React.MouseEvent, company: Company) => {
        e.stopPropagation();
        setEditingCompany(company);
        setEditSector(company.sector);
        setEditStage(company.stage);
        setEditGeo(company.geography);
        setIsEditOpen(true);
    };

    const handleEditSubmit = () => {
        if (!editingCompany) return;
        const updated = companies.map(c =>
            c.id === editingCompany.id
                ? { ...c, sector: editSector, stage: editStage as import("@/types").Stage, geography: editGeo }
                : c
        );
        setCompanies(updated);
        // Sync localStorage
        const savedAdded: Company[] = JSON.parse(localStorage.getItem("scoutstack_added_companies") || "[]");
        const updatedAdded = savedAdded.map(c =>
            c.id === editingCompany.id
                ? { ...c, sector: editSector, stage: editStage as import("@/types").Stage, geography: editGeo }
                : c
        );
        localStorage.setItem("scoutstack_added_companies", JSON.stringify(updatedAdded));
        setIsEditOpen(false);
        setEditingCompany(null);
    };

    return (
        <>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Companies</h1>
                        <p className="text-muted-foreground mt-1">Discover and enrich high-potential startups.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" onClick={handleSaveSearch}>
                            <Search className="mr-2 h-4 w-4" /> Save Search
                        </Button>
                        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                            <DialogTrigger asChild>
                                <Button variant="default"><Plus className="mr-2 h-4 w-4" /> Add Company</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add New Company</DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Company Name *</label>
                                        <Input
                                            placeholder="e.g. Zomato"
                                            value={newCompanyName}
                                            onChange={(e) => setNewCompanyName(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Website URL *</label>
                                        <Input
                                            placeholder="https://zomato.com"
                                            value={newCompanyUrl}
                                            onChange={(e) => setNewCompanyUrl(e.target.value)}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Sector</label>
                                            <Input
                                                placeholder="e.g. Food Delivery"
                                                value={newCompanySector}
                                                onChange={(e) => setNewCompanySector(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Stage</label>
                                            <Select value={newCompanyStage} onValueChange={setNewCompanyStage}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select stage" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {["Pre-Seed", "Seed", "Series A", "Series B", "Series C", "Growth", "Public", "Acquired"].map(s => (
                                                        <SelectItem key={s} value={s}>{s}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Geography / HQ</label>
                                        <Input
                                            placeholder="e.g. Gurugram, India"
                                            value={newCompanyGeo}
                                            onChange={(e) => setNewCompanyGeo(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                                    <Button onClick={handleAddCompanySubmit} disabled={!newCompanyName || !newCompanyUrl}>Save Company</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <div className="bg-card border rounded-xl p-4 shadow-sm flex flex-col gap-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search companies or domains..."
                                className="pl-9 bg-background"
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                            <Select value={sectorFilter} onValueChange={(v) => { setSectorFilter(v); setPage(1); }}>
                                <SelectTrigger className="w-[140px] bg-background">
                                    <SelectValue placeholder="Sector" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Sectors</SelectItem>
                                    {sectors.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                </SelectContent>
                            </Select>

                            <Select value={stageFilter} onValueChange={(v) => { setStageFilter(v); setPage(1); }}>
                                <SelectTrigger className="w-[140px] bg-background">
                                    <SelectValue placeholder="Stage" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Stages</SelectItem>
                                    {stages.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                </SelectContent>
                            </Select>

                            <Select value={geoFilter} onValueChange={(v) => { setGeoFilter(v); setPage(1); }}>
                                <SelectTrigger className="w-[140px] bg-background">
                                    <SelectValue placeholder="Geography" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Geos</SelectItem>
                                    {geos.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="rounded-md border bg-background overflow-hidden">
                        <Table>
                            <TableHeader className="bg-muted/50">
                                <TableRow>
                                    <TableHead className="cursor-pointer font-semibold hover:bg-muted/80 transition-colors" onClick={() => toggleSort("name")}>
                                        Company {sortField === "name" && <ArrowUpDown className="ml-1 h-3 w-3 inline" />}
                                    </TableHead>
                                    <TableHead>Sector</TableHead>
                                    <TableHead>Stage</TableHead>
                                    <TableHead>Geography</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paginatedData.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-40 text-center">
                                            <p className="text-muted-foreground">No companies found matching filters.</p>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedData.map((company) => (
                                        <TableRow
                                            key={company.id}
                                            className="cursor-pointer hover:bg-muted/40 transition-colors group"
                                            onClick={() => router.push(`/companies/${company.id}`)}
                                        >
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-foreground group-hover:text-primary transition-colors">{company.name}</span>
                                                    <span className="text-xs text-muted-foreground">{new URL(company.website).hostname}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center text-sm">
                                                    <Briefcase className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                                                    {company.sector}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="secondary" className="font-medium bg-blue-500/10 text-blue-500 hover:bg-blue-500/20">{company.stage}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center text-sm text-muted-foreground">
                                                    <Globe2 className="mr-2 h-3.5 w-3.5" />
                                                    {company.geography}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right" onClick={e => e.stopPropagation()}>
                                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-7 w-7 hover:bg-blue-500/10 hover:text-blue-400"
                                                        onClick={(e) => openEdit(e, company)}
                                                        title="Edit company"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-7 w-7 hover:bg-red-500/10 hover:text-red-400"
                                                        onClick={(e) => handleDelete(e, company.id)}
                                                        title="Delete company"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                            Showing {filteredData.length === 0 ? 0 : (page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, filteredData.length)} of {filteredData.length} entries
                        </span>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <span className="text-sm font-medium w-8 text-center">{page}</span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page >= totalPages || totalPages === 0}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Company Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Company: {editingCompany?.name}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Sector</label>
                            <Input
                                placeholder="e.g. Food Delivery"
                                value={editSector}
                                onChange={(e) => setEditSector(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Stage</label>
                            <Select value={editStage} onValueChange={setEditStage}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select stage" />
                                </SelectTrigger>
                                <SelectContent>
                                    {["Pre-Seed", "Seed", "Series A", "Series B", "Series C", "Growth", "Public", "Acquired", "Unknown"].map(s => (
                                        <SelectItem key={s} value={s}>{s}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Geography / HQ</label>
                            <Input
                                placeholder="e.g. Gurugram, India"
                                value={editGeo}
                                onChange={(e) => setEditGeo(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                        <Button onClick={handleEditSubmit}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

