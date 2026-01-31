"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Github, Loader2, Command, Eye, EyeOff } from "lucide-react";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);
      // Rough check for profile completion logic
      if (user.full_name === null) {
        router.replace("/edit-profile");
      } else {
        router.replace("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Invalid email or password");
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen grid lg:grid-cols-2 bg-white text-slate-900 font-sans">
      {/* Left: Branding & Visuals */}
      <div className="hidden lg:flex flex-col justify-between bg-[#F3F4F6] p-12 relative overflow-hidden">
        {/* Logo */}
        <div className="flex items-center gap-2 z-10">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <Command className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">Sprint Manager</span>
        </div>

        {/* Hero Image Section */}
        <div className="flex-1 flex flex-col justify-center items-center relative z-10 mt-8 mb-8">
          <div className="relative w-full max-w-[500px] aspect-[4/3]">
            <Image
              src="/dashboard-visual.png"
              alt="Dashboard Preview"
              fill
              className="object-contain drop-shadow-2xl rounded-xl"
            />
          </div>
        </div>

        {/* Bottom Text */}
        <div className="z-10 space-y-6">
          <div className="space-y-4">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
              Orchestrate your engineering impact.
            </h1>
            <p className="text-slate-600 text-lg max-w-md leading-relaxed">
              Precision sprint management for high-velocity teams. Align efforts, track progress, and deliver software with predictable excellence.
            </p>
          </div>

          <div className="flex items-center gap-4 pt-2">
            <div className="flex -space-x-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden relative">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 123}`} alt="User" />
                </div>
              ))}
            </div>
            <p className="text-sm font-medium text-slate-600">Joined by 10,000+ engineers this month</p>
          </div>
        </div>

        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-100/50 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/4 pointer-events-none mix-blend-multiply" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-100/50 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/4 pointer-events-none mix-blend-multiply" />
      </div>

      {/* Right: Login Form */}
      <div className="flex flex-col items-center justify-center p-8 sm:p-12 lg:p-24 bg-white">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Login to Sprint Manager</h2>
            <p className="text-slate-500">
              Welcome back! Please enter your details or use your preferred social provider.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" className="w-full h-11 bg-white text-slate-700 border-slate-200 hover:bg-slate-50">
              <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path></svg>
              Google
            </Button>
            <Button variant="outline" className="w-full h-11 bg-white text-slate-700 border-slate-200 hover:bg-slate-50">
              <Github className="mr-2 h-4 w-4" />
              GitHub
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-slate-500">or continue with email</span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-red-50 text-red-600 text-sm font-medium text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700" htmlFor="email">Email Address</label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@company.com"
                className="h-11 border-slate-200 focus-visible:ring-blue-600 text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700" htmlFor="password">Password</label>
                <a href="#" className="text-sm font-semibold text-blue-600 hover:text-blue-500 hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="h-11 border-slate-200 focus-visible:ring-blue-600 text-slate-900 placeholder:text-slate-400 pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="remember" className="border-slate-300 text-blue-600 focus:ring-blue-600" />
              <label
                htmlFor="remember"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-600"
              >
                Remember me for 30 days
              </label>
            </div>

            <Button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm" disabled={loading}>
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing In...</> : "Sign In"}
            </Button>
          </form>

          <div className="text-center pt-2">
            <p className="text-sm text-slate-600">
              Don't have an account?{" "}
              <a href="/signup" className="text-blue-600 font-semibold hover:underline">
                Start your 14-day free trial
              </a>
            </p>
          </div>

          <div className="pt-8 mt-8 border-t border-slate-100 flex justify-center gap-6 text-xs text-slate-500 font-medium">
            <a href="#" className="hover:text-slate-800">PRIVACY POLICY</a>
            <a href="#" className="hover:text-slate-800">TERMS OF SERVICE</a>
            <a href="#" className="hover:text-slate-800">HELP CENTER</a>
          </div>
        </div>
      </div>
    </div>
  );
}

