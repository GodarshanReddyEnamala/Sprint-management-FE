"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useState } from "react";
import {
    LayoutDashboard,
    KanbanSquare,
    ListTodo,
    Users,
    BarChart3,
    Settings,
    Plus,
    Command
} from "lucide-react";

export function Sidebar() {
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);

    const navItems = [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Board", href: "/board", icon: KanbanSquare },
        { name: "Backlog", href: "/backlog", icon: ListTodo },
        { name: "Team", href: "/team", icon: Users },
        { name: "Reports", href: "/reports", icon: BarChart3 },
    ];

    return (
        <aside className={cn(
            "hidden flex-col border-r bg-white h-screen sticky top-0 md:flex transition-all duration-300",
            isCollapsed ? "w-20" : "w-64"
        )}>
            <div
                className={cn("flex h-16 items-center gap-2 border-b px-6 cursor-pointer", isCollapsed && "justify-center px-0")}
                onClick={() => setIsCollapsed(!isCollapsed)}
            >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 shrink-0">
                    <Command className="h-5 w-5 text-white" />
                </div>
                {!isCollapsed && <span className="text-lg font-bold text-slate-900 animate-in fade-in duration-300">Sprint Manager</span>}
            </div>

            <div className="flex-1 overflow-y-auto py-6 px-4">
                <nav className="space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-blue-50 text-blue-600"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                                    isCollapsed && "justify-center px-2"
                                )}
                                title={isCollapsed ? item.name : undefined}
                            >
                                <item.icon className={cn("h-5 w-5 shrink-0", isActive ? "text-blue-600" : "text-slate-400")} />
                                {!isCollapsed && <span className="animate-in fade-in duration-300">{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="p-4 border-t space-y-4">
                <Link
                    href="/settings"
                    className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                        isCollapsed && "justify-center px-2"
                    )}
                    title={isCollapsed ? "Settings" : undefined}
                >
                    <Settings className="h-5 w-5 text-slate-400 shrink-0" />
                    {!isCollapsed && <span className="animate-in fade-in duration-300">Settings</span>}
                </Link>
                <button
                    className={cn(
                        "flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600",
                        isCollapsed ? "px-0" : "px-4"
                    )}
                    title={isCollapsed ? "Create Issue" : undefined}
                >
                    <Plus className="h-5 w-5" />
                    {!isCollapsed && <span className="animate-in fade-in duration-300">Create Issue</span>}
                </button>
            </div>
        </aside>
    );
}
