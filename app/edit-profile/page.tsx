"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, User, Mail, Phone, MapPin, Building2, Briefcase } from "lucide-react";

export default function EditProfilePage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("")
  const [organisation, setOrganisation] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_URL}/users/${user.id}`);
        if (!res.ok) throw new Error("Failed to fetch profile");

        const data = await res.json();

        setName(data.full_name ?? "");
        setEmail(data.email ?? "");
        setMobile(data.mobile ?? "");
        setRole(data.role ?? "");
        setLocation(data.location ?? "");
        setOrganisation(data.organisation ?? "");
      } catch (err) {
        console.error(err);
        setError("Failed to load profile");
      }
    };

    fetchProfile();
  }, [loading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) return;
    setSaving(true);

    const toNull = (val: string) => (val.trim() === "" ? null : val.trim());

    try {
      const res = await fetch(`${API_URL}/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: name.trim(),
          email: email.trim(),
          mobile: toNull(mobile),
          role: toNull(role),
          location: toNull(location),
          organisation: toNull(organisation),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to update profile");
      }

      const updated = await res.json();
      localStorage.setItem("user", JSON.stringify(updated));

      const previousPage = document.referrer;
      if (previousPage && !previousPage.includes("/login")) {
        router.back();
      } else {
        router.replace("/dashboard");
      }
    } catch (err: any) {
      setError(err?.message || String(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-background">
      <Card className="max-w-xl w-full border border-border shadow-lg">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Edit Profile</CardTitle>
              <CardDescription>Update your personal information</CardDescription>
            </div>
            <Button variant="destructive" size="sm" onClick={() => logout()}>Logout</Button>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md">{error}</div>}

            <div className="grid gap-2">
              <label className="text-sm font-medium flex items-center gap-2"><User className="h-4 w-4" /> Name</label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium flex items-center gap-2"><Mail className="h-4 w-4" /> Email</label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium flex items-center gap-2"><Phone className="h-4 w-4" /> Mobile</label>
                <Input value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="+1234567890" />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium flex items-center gap-2"><Briefcase className="h-4 w-4" /> Role</label>
                <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Software Engineer" />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium flex items-center gap-2"><MapPin className="h-4 w-4" /> Location</label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country" />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium flex items-center gap-2"><Building2 className="h-4 w-4" /> Organisation</label>
                <Input value={organisation} onChange={(e) => setOrganisation(e.target.value)} placeholder="Company Name" />
              </div>
            </div>

            <div className="pt-4 flex gap-3">
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Changes
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
            </div>

          </form>
        </CardContent>
      </Card>
    </div>
  );
}
