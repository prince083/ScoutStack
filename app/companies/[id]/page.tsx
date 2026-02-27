"use client";

import { useEffect, useState } from "react";
import { seedCompanies } from "@/lib/data";
import { CompanyProfile } from "@/components/CompanyProfile";
import { Company } from "@/types";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CompanyPage({ params }: { params: { id: string } }) {
    const [company, setCompany] = useState<Company | null | undefined>(undefined);

    useEffect(() => {
        let found = seedCompanies.find((c) => c.id === params.id);
        if (!found) {
            const saved = localStorage.getItem("scoutstack_added_companies");
            if (saved) {
                const addedCompanies: Company[] = JSON.parse(saved);
                found = addedCompanies.find((c) => c.id === params.id);
            }
        }
        setCompany(found || null);
    }, [params.id]);

    if (company === undefined) {
        return <div className="p-12 text-center text-muted-foreground animate-pulse">Loading profile...</div>;
    }

    if (company === null) {
        return (
            <div className="p-12 text-center flex flex-col items-center justify-center min-h-[60vh]">
                <h1 className="text-3xl font-bold tracking-tight mb-2">404 - Not Found</h1>
                <p className="text-muted-foreground max-w-sm mb-6">The company you are looking for does not exist or hasn&apos;t been added yet.</p>
                <Link href="/companies" className="inline-flex items-center text-sm font-medium text-primary hover:underline">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Return to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-full">
            <CompanyProfile initialCompany={company} />
        </div>
    );
}
