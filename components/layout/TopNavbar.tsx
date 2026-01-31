"use client";

import { Bell, Search, Menu, Command } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export function TopNavbar({ onMenuClick }: { onMenuClick?: () => void }) {
    const { user } = useAuth();

    return (
        <header className="flex h-16 items-center justify-between border-b bg-white px-6 sticky top-0 z-10 w-full">
            <div className="flex items-center gap-4 w-full max-w-md text-slate-400">
                <button
                    onClick={onMenuClick}
                    className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md"
                >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 shrink-0">
                        <Command className="h-5 w-5 text-white" />
                    </div>
                </button>
                <div className="relative w-full">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                        type="search"
                        placeholder="Search tasks, sprints, or people..."
                        className="w-full bg-slate-50 pl-9 border-none focus-visible:ring-1 focus-visible:ring-blue-600 focus-visible:scale-[1.01] transition-all"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <button className="relative rounded-full bg-white p-2 text-slate-500 hover:bg-slate-100 focus:outline-none">
                    <span className="sr-only">View notifications</span>
                    <Bell className="h-5 w-5" />
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                </button>

                <div className="h-8 w-[1px] bg-slate-200 mx-1" />

                <Link href="/edit-profile" className="flex items-center gap-3 pl-1 cursor-pointer hover:bg-slate-50 p-1 rounded-full transition-colors">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium text-slate-900 leading-none">{user?.full_name || "Guest User"}</p>
                        <p className="text-xs text-slate-500 mt-1">{user?.organisation || "Developer"}</p>
                    </div>
                    <div className="h-9 w-9 overflow-hidden rounded-full border border-slate-200 bg-slate-100 relative">
                        <img
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || "guest"}`}
                            alt="Avatar"
                            className="h-full w-full object-cover"
                        />
                    </div>
                </Link>
            </div>
        </header>
    );
}
