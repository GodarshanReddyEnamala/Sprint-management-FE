"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSearch } from "@/context/SearchContext";
import { Input } from "@/components/ui/input";
import { LayoutDashboard, UserCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LogoHeader() {
    const pathname = usePathname();
    const isAuthPage = pathname === "/login" || pathname === "/signup";
    const { searchQuery, setSearchQuery } = useSearch();

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-16 items-center justify-between px-6">

                {/* Brand */}
                <div className="flex items-center gap-2">
                    <LayoutDashboard className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold tracking-tight">Sprint Manager</span>
                </div>

                {/* Search (Only on Project Pages) */}
                {!isAuthPage && pathname.startsWith("/projects") && (
                    <div className="relative w-full max-w-sm hidden md:block">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search tasks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-muted/50 pl-9 focus-visible:ring-primary"
                        />
                    </div>
                )}

                {/* Profile Link */}
                {!isAuthPage && (
                    <Link href="/edit-profile">
                        <Button variant="ghost" size="icon" className="rounded-full">
                            <UserCircle className="h-6 w-6 text-muted-foreground hover:text-foreground transition-colors" />
                        </Button>
                    </Link>
                )}
            </div>
        </header>
    );
}
