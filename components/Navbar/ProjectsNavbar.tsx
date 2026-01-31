"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function ProjectsNavbar() {
    const pathname = usePathname();
    const isAuthPage = pathname === "/login" || pathname === "/signup";

    if (isAuthPage) return null;

    // Extract project ID if we are in a project page
    const projectMatch = pathname.match(/\/projects\/(\d+)/);
    const projectId = projectMatch ? projectMatch[1] : null;

    return (
        <div className="border-b bg-background/95 backdrop-blur">
            <div className="flex h-12 items-center px-6 gap-6 text-sm font-medium">
                <Link
                    href="/dashboard"
                    className={cn(
                        "transition-colors hover:text-foreground/80",
                        pathname === "/dashboard" ? "text-primary font-bold" : "text-muted-foreground"
                    )}
                >
                    All Projects
                </Link>

                {projectId && (
                    <>
                        <span className="h-4 w-[1px] bg-border" /> {/* Separator */}
                        <Link
                            href={`/projects/${projectId}/list`}
                            className={cn(
                                "transition-colors hover:text-foreground/80",
                                pathname.includes("/list") ? "text-primary font-bold" : "text-muted-foreground"
                            )}
                        >
                            Task List
                        </Link>
                        <Link
                            href={`/projects/${projectId}/board`}
                            className={cn(
                                "transition-colors hover:text-foreground/80",
                                pathname.includes("/board") ? "text-primary font-bold" : "text-muted-foreground"
                            )}
                        >
                            Kanban Board
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
}
