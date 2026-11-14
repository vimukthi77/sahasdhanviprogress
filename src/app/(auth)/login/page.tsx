"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("project.manager@lakdhanavi.com");
  const [password, setPassword] = useState("Admin@12345");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        router.push("/");
      } else {
        setError(json.error || "Login credentials rejected");
      }
    } catch (err: any) {
      setError(err.message || "Failed to log in");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (targetEmail: string) => {
    setEmail(targetEmail);
    setPassword("Admin@12345");
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center items-center p-4 select-none">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center gap-3 p-3 bg-navy-900 rounded-2xl border border-slate-800 shadow-xl">
            <div className="relative w-12 h-12 bg-white rounded-xl p-1 flex items-center justify-center">
              <Image
                src="/images/company-logo.png"
                alt="Lakdhanavi Logo"
                width={42}
                height={42}
                className="object-contain"
              />
            </div>
            <div className="relative w-12 h-12 bg-white rounded-xl p-1 flex items-center justify-center">
              <Image
                src="/images/project-logo.png"
                alt="Project Logo"
                width={38}
                height={38}
                className="object-contain"
              />
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Lakdhanavi Power Plant EPC
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Construction Progress Monitoring & Engineering Document Management
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-navy-900/90 p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-5">
          {error && (
            <div className="p-3 bg-red-950/40 border border-red-500/40 rounded-xl text-red-300 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-300 font-medium block mb-1">Project Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@lakdhanavi.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-navy-950 border border-slate-700 rounded-xl text-white font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300 font-medium block mb-1">Secure Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2.5 bg-navy-950 border border-slate-700 rounded-xl text-white font-mono"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-brand-blue hover:bg-blue-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40 transition-all mt-2"
            >
              {loading ? "Authenticating..." : "Sign In to EPC Portal"} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Role Selector */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2">
            <span className="text-[11px] font-semibold text-slate-400 block text-center uppercase tracking-wider">
              Quick Role Switch (Demo Mode)
            </span>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickFill("project.manager@lakdhanavi.com")}
                className="p-2 rounded-lg bg-navy-950 hover:bg-navy-800 text-slate-300 text-left border border-slate-800 transition-colors"
              >
                <strong className="text-white block">Project Director</strong>
                <span className="text-[10px] text-slate-500">Full Executive Access</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill("civil.head@lakdhanavi.com")}
                className="p-2 rounded-lg bg-navy-950 hover:bg-navy-800 text-slate-300 text-left border border-slate-800 transition-colors"
              >
                <strong className="text-amber-400 block">Civil Head</strong>
                <span className="text-[10px] text-slate-500">Civil Scope Lead</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill("mech.head@lakdhanavi.com")}
                className="p-2 rounded-lg bg-navy-950 hover:bg-navy-800 text-slate-300 text-left border border-slate-800 transition-colors"
              >
                <strong className="text-cyan-400 block">Mechanical Head</strong>
                <span className="text-[10px] text-slate-500">Equipment & Piping</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill("elec.head@lakdhanavi.com")}
                className="p-2 rounded-lg bg-navy-950 hover:bg-navy-800 text-slate-300 text-left border border-slate-800 transition-colors"
              >
                <strong className="text-purple-400 block">Electrical Head</strong>
                <span className="text-[10px] text-slate-500">Substation & HV</span>
              </button>
            </div>
          </div>
        </div>

        {/* Security badge */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Role-Based Access Control • BCrypt Hashing • MongoDB Atlas</span>
        </div>
      </div>
    </div>
  );
}
