"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ProjectList } from "@/components/dashboard/ProjectList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Zap, Ban, ArrowRight, MoreHorizontal } from "lucide-react";


export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  return (
    <div className="space-y-8">
      {/* Recent Projects Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Recent Projects</h3>
        <ProjectList />
      </div>
    </div>
  );
}