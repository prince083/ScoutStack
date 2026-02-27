"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, List, Bookmark, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
    { name: "Companies", href: "/companies", icon: Building2 },
    { name: "My Lists", href: "/lists", icon: List },
    { name: "Saved Searches", href: "/saved", icon: Bookmark },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="flex h-full w-64 flex-col border-r border-border/40 bg-background/30 backdrop-blur-xl">
            <div className="flex h-16 items-center border-b border-border/40 px-6">
                <Link href="/" className="flex items-center gap-2 font-semibold hover:opacity-80 transition-opacity">
                    <div className="rounded-md bg-primary p-1">
                        <LayoutDashboard className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <span className="text-lg font-bold tracking-tight">ScoutStack</span>
                </Link>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
                <nav className="grid gap-1 px-4 text-sm font-medium">
                    {navigation.map((item) => {
                        const isActive = pathname.startsWith(item.href);
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 rounded-md px-3 py-2 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground",
                                    isActive ? "bg-accent text-accent-foreground font-semibold" : ""
                                )}
                            >
                                <item.icon className="h-4 w-4" />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>
            <div className="mt-auto border-t border-border/40 p-4">
                <div className="rounded-xl bg-accent/50 p-4">
                    <p className="text-xs font-medium text-foreground">ScoutStack Pro</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Unlimited enrichments and exports.
                    </p>
                    <button className="mt-3 w-full rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
                        Upgrade
                    </button>
                </div>
            </div>
        </div>
    );
}
