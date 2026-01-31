"use client";
import './globals.css';
import { AuthProvider } from "@/context/AuthContext";
import ProjectsNavbar from "@/components/Navbar/ProjectsNavbar";
import LogoHeader from "@/components/LogoHeader/LogoHeader";
import { SearchProvider } from "@/context/SearchContext";
import { usePathname } from "next/navigation";
import { Outfit } from "next/font/google"; // Use Outfit for premium feel

const outfit = Outfit({ subsets: ["latin"] });

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const isDashboardPage = pathname?.startsWith("/dashboard");

  return (
    <html lang="en" className="dark">
      <head>
        <title>Sprint Manager</title>
      </head>
      <body className={`${outfit.className} bg-background text-foreground min-h-screen antialiased selection:bg-primary/20`}>
        <AuthProvider>
          <SearchProvider>
            {/* We will redesign these components next, keeping structure for now */}
            <div className="relative flex min-h-screen flex-col">
              {!isAuthPage && !isDashboardPage && <LogoHeader />}
              {!isAuthPage && !isDashboardPage && <ProjectsNavbar />}
              <main className="flex-1 w-full relative">
                {/* Subtle background glow effect */}
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
                {children}
              </main>
            </div>
          </SearchProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
