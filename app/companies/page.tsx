import { seedCompanies } from "@/lib/data";
import { CompaniesTable } from "@/components/CompaniesTable";

export default function CompaniesPage() {
    return (
        <div className="py-6 min-h-full">
            <CompaniesTable initialData={seedCompanies} />
        </div>
    );
}
