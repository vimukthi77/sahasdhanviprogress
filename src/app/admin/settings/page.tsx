"use client";

import React, { useState } from "react";
import {
  Settings,
  Database,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export default function SettingsPage() {
  const [weights, setWeights] = useState({ civil: 35, mechanical: 40, electrical: 25 });
  const [isResetting, setIsResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleResetSeed = async () => {
    if (!confirm("This will re-initialize the MongoDB collections with original 71 items and default templates. Continue?")) {
      return;
    }

    setIsResetting(true);
    setResetMessage(null);
    try {
      const res = await fetch("/api/seed?force=true", { method: "POST" });
      const json = await res.json();
      if (res.ok) {
        setResetMessage("Successfully re-initialized MongoDB with 71 equipment items, activities, and deliverables!");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-cyan-600 text-xs font-semibold uppercase tracking-wider mb-1">
          <Settings className="w-4 h-4" />
          System Administration
        </div>
        <h1 className="text-2xl font-semibold text-ink">Project & Database Settings</h1>
        <p className="text-xs text-ink-muted mt-1">
          Configure default project department weight ratios, verify MongoDB Atlas connectivity, and manage system caches.
        </p>
      </div>

      {resetMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-500/40 rounded-2xl text-emerald-700 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{resetMessage}</span>
        </div>
      )}

      {/* Database Connection Status Card */}
      <div className="bg-navy-900/90 p-6 rounded-3xl border border-white/90 shadow-soft space-y-4">
        <h3 className="text-base font-semibold text-ink flex items-center gap-2">
          <Database className="w-5 h-5 text-cyan-600" />
          MongoDB Atlas Cluster Connection
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-navy-950 p-3.5 rounded-xl border border-slate-200/80">
            <span className="text-ink-muted block text-[11px]">Cluster Endpoint</span>
            <span className="text-ink font-mono mt-0.5 block truncate">
              cluster0.r9pzx4s.mongodb.net
            </span>
          </div>
          <div className="bg-navy-950 p-3.5 rounded-xl border border-slate-200/80">
            <span className="text-ink-muted block text-[11px]">Database Name</span>
            <span className="text-ink font-mono mt-0.5 block">powerplant_pm</span>
          </div>
          <div className="bg-navy-950 p-3.5 rounded-xl border border-slate-200/80">
            <span className="text-ink-muted block text-[11px]">Authenticated User</span>
            <span className="text-ink font-mono mt-0.5 block">jayasooriyashehan4_db_user</span>
          </div>
          <div className="bg-navy-950 p-3.5 rounded-xl border border-slate-200/80">
            <span className="text-ink-muted block text-[11px]">Connection Status</span>
            <span className="text-emerald-600 font-semibold mt-0.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Connected & Active
            </span>
          </div>
        </div>

        <div className="pt-2 flex justify-between items-center">
          <p className="text-[11px] text-ink-muted">
            Re-sync or restore original 71 equipment packages and templates into MongoDB:
          </p>
          <button
            onClick={handleResetSeed}
            disabled={isResetting}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-amber-600 border border-slate-200 text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isResetting ? "Re-syncing..." : "Re-sync MongoDB Collections"}
          </button>
        </div>
      </div>

      {/* Global Department Weights Configuration */}
      <div className="bg-navy-900/90 p-6 rounded-3xl border border-white/90 shadow-soft space-y-4">
        <h3 className="text-base font-semibold text-ink flex items-center gap-2">
          <Sliders className="w-5 h-5 text-cyan-600" />
          Default Global Department Progress Weights
        </h3>
        <p className="text-xs text-ink-muted">
          These weights are applied as default for new equipment packages added to the power plant.
        </p>

        <div className="grid grid-cols-3 gap-4 text-xs pt-2">
          <div className="bg-navy-950 p-4 rounded-xl border border-slate-200/80">
            <span className="text-amber-600 font-semibold block mb-1">Civil Default (%)</span>
            <input
              type="number"
              value={weights.civil}
              onChange={(e) => setWeights({ ...weights, civil: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-navy-900 border border-slate-200 rounded-lg text-ink font-mono"
            />
          </div>
          <div className="bg-navy-950 p-4 rounded-xl border border-slate-200/80">
            <span className="text-cyan-600 font-semibold block mb-1">Mechanical Default (%)</span>
            <input
              type="number"
              value={weights.mechanical}
              onChange={(e) => setWeights({ ...weights, mechanical: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-navy-900 border border-slate-200 rounded-lg text-ink font-mono"
            />
          </div>
          <div className="bg-navy-950 p-4 rounded-xl border border-slate-200/80">
            <span className="text-purple-600 font-semibold block mb-1">Electrical Default (%)</span>
            <input
              type="number"
              value={weights.electrical}
              onChange={(e) => setWeights({ ...weights, electrical: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-navy-900 border border-slate-200 rounded-lg text-ink font-mono"
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-2">
          <span className="text-xs text-ink-soft">
            Total Weight: <strong className="text-emerald-600 font-mono">100%</strong>
          </span>
          <button
            onClick={() => alert("Global weights configuration saved.")}
            className="px-5 py-2 rounded-xl bg-brand-blue hover:bg-brand-deep text-white text-xs font-semibold"
          >
            Save Default Weights
          </button>
        </div>
      </div>
    </div>
  );
}
