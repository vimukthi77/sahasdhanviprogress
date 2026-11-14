"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { KPICards } from "@/components/dashboard/KPICards";
import { DepartmentComparisonChart } from "@/components/dashboard/DepartmentComparisonChart";
import { DelayedItemsTable } from "@/components/dashboard/DelayedItemsTable";
import { RecentActivityList } from "@/components/dashboard/RecentActivityList";
import { InteractivePlotPlan, PlotPlanItem } from "@/components/plant/InteractivePlotPlan";
import {
  Layers,
  HardHat,
  Box,
  MapPin,
  RefreshCw,
  ArrowRight,
  Sparkles,
  Play,
  RotateCcw,
  CheckCircle2,
  Sliders,
  ExternalLink,
} from "lucide-react";

// Dynamically import 3D Viewer with SSR disabled
const Plant3DViewerDynamic = dynamic(
  () => import("@/components/plant/Plant3DViewer").then((mod) => mod.Plant3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[640px] bg-navy-950 rounded-3xl border border-slate-800 flex flex-col items-center justify-center text-slate-400 gap-3">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-cyan-400 rounded-full animate-spin" />
        <span className="text-xs font-mono">Loading 3D Digital Twin Engine...</span>
      </div>
    ),
  }
);

export default function DashboardPage() {
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<any>(null);
  const [plotItems, setPlotItems] = useState<PlotPlanItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  // First page Hero mode toggle: 'render' (photorealistic 3D image) vs 'interactive-3d' (live WebGL build animation)
  const [heroMode, setHeroMode] = useState<"render" | "interactive-3d">("render");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/dashboard");
      const json = await res.json();

      if (json.needsSeed) {
        const seedRes = await fetch("/api/seed", { method: "POST" });
        if (seedRes.ok) {
          const secondRes = await fetch("/api/dashboard");
          const secondJson = await secondRes.json();
          setData(secondJson);
        }
      } else if (json.success) {
        setData(json);
      } else {
        setError(json.error || "Failed to load project dashboard");
      }

      const plotRes = await fetch("/api/construction/items");
      if (plotRes.ok) {
        const plotData = await plotRes.json();
        setPlotItems(plotData.items || []);
      }
    } catch (err: any) {
      setError(err.message || "Failed to connect to database");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] text-slate-300 space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-cyan-400 rounded-full animate-spin" />
        <p className="text-sm font-semibold tracking-wide text-slate-300 font-mono">
          Connecting to Sahasdhanvi 350 MW CCPP Database & Analytics...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-red-950/30 border border-red-500/40 rounded-2xl text-center max-w-xl mx-auto my-12">
        <p className="text-red-400 font-bold mb-2">System Connection Error</p>
        <p className="text-xs text-slate-300 mb-4">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-semibold"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* 1. EXECUTIVE HERO BANNER & 3D PLANT SHOWCASE */}
      <div className="bg-gradient-to-br from-navy-900 via-navy-900 to-navy-950 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden relative">
        {/* Header Metadata */}
        <div className="p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-800/80">
          <div>
            <div className="flex items-center gap-2 text-brand-glow text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Sahasdhanvi 350 MW Combined Cycle Power Plant
            </div>
            <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight leading-tight">
              Sahasdhanvi 350 MW Combined Cycle Power Plant
            </h1>
            <p className="text-xs text-slate-400 mt-2 max-w-3xl leading-relaxed">
              EPC project control & digital twin monitoring center. Track the physical erection of all 71 equipment packages, live weighted department milestones, and independent Civil, Mechanical, and Electrical engineering deliverables.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* View Mode Switcher */}
            <div className="flex bg-navy-950 rounded-xl p-1 border border-slate-800 text-xs">
              <button
                onClick={() => setHeroMode("render")}
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all ${
                  heroMode === "render"
                    ? "bg-brand-blue text-white shadow-md shadow-blue-900/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Photorealistic 3D Render
              </button>
              <button
                onClick={() => setHeroMode("interactive-3d")}
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  heroMode === "interactive-3d"
                    ? "bg-cyan-600 text-white shadow-md shadow-cyan-900/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                3D Build Animation
              </button>
            </div>

            <button
              onClick={fetchDashboardData}
              className="p-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 border border-slate-700 transition-colors"
              title="Refresh All Dashboard Metrics"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hero Visual Area: Photorealistic Render vs Interactive 3D Digital Twin */}
        {heroMode === "render" ? (
          <div className="relative w-full h-[540px] md:h-[620px] bg-slate-950 overflow-hidden group">
            <Image
              src="/images/plant-3d-render.jpg"
              alt="Sahasdhanvi 350 MW Combined Cycle Power Plant 3D View"
              fill
              priority
              className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-transparent opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-950/60 via-transparent to-transparent" />

            {/* Floating Highlights Tag on Top of 3D Render */}
            <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pointer-events-none">
              <div className="bg-navy-900/90 p-4 rounded-2xl border border-slate-700/80 backdrop-blur-md shadow-2xl max-w-md pointer-events-auto space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                    Sahasdhanvi 350 MW CCPP Architectural Visualization
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                    350 MW Combined Cycle
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white">
                  Gas Turbine Island, Steam Turbine Hall, HRSG Striped Stacks & Cooling Complex
                </h3>
                <p className="text-xs text-slate-300">
                  Dual-fuel heavy-duty gas turbine generator, bottoming steam cycle with heat recovery steam generator (HRSG), and high-voltage 220kV power evacuation switchyard.
                </p>
                <div className="pt-1 flex items-center gap-3">
                  <button
                    onClick={() => setHeroMode("interactive-3d")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md"
                  >
                    <Play className="w-3.5 h-3.5" /> Launch Ground-to-Build Animation
                  </button>
                  <Link
                    href="/plant/3d-view"
                    className="text-xs text-brand-glow hover:underline font-semibold"
                  >
                    Full 3D Model Explorer →
                  </Link>
                </div>
              </div>

              {/* Quick Spec Highlights */}
              <div className="flex flex-wrap gap-2.5 pointer-events-auto">
                <div className="bg-navy-900/90 px-3.5 py-2 rounded-xl border border-slate-700/80 backdrop-blur-md text-xs text-slate-300">
                  <span className="text-slate-400 block text-[10px]">Capacity</span>
                  <strong className="text-white font-mono text-sm">350 MW</strong>
                </div>
                <div className="bg-navy-900/90 px-3.5 py-2 rounded-xl border border-slate-700/80 backdrop-blur-md text-xs text-slate-300">
                  <span className="text-slate-400 block text-[10px]">Configuration</span>
                  <strong className="text-cyan-400 font-mono text-sm">1 GT + 1 HRSG + 1 ST</strong>
                </div>
                <div className="bg-navy-900/90 px-3.5 py-2 rounded-xl border border-slate-700/80 backdrop-blur-md text-xs text-slate-300">
                  <span className="text-slate-400 block text-[10px]">Evacuation</span>
                  <strong className="text-purple-400 font-mono text-sm">220 kV Switchyard</strong>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 md:p-6 bg-slate-950">
            <Plant3DViewerDynamic
              items={plotItems as any}
              initialBuildProgress={0}
              autoplayBuild={true}
            />
          </div>
        )}
      </div>

      {/* 2. PRIMARY KPI CARDS (MODULE A & MODULE B) */}
      {data?.kpis && <KPICards kpis={data.kpis} />}

      {/* 3. INTERACTIVE PLOT PLAN SITE WORKSPACE */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              Interactive Plot Plan Workspace (71 Equipment Items)
            </h2>
            <p className="text-xs text-slate-400">
              Correlated 2D layout mapping all numbered equipment items over the original engineering plot plan drawing
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/plot-plan"
              className="text-xs text-brand-glow hover:underline font-semibold"
            >
              Coordinate Calibration Tool →
            </Link>
          </div>
        </div>

        <InteractivePlotPlan items={plotItems} />
      </div>

      {/* 4. DEPARTMENT COMPARISON CHARTS & DELAYED MILESTONES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {data?.departmentComparison && (
          <DepartmentComparisonChart data={data.departmentComparison} />
        )}

        <DelayedItemsTable items={data?.delayedItems || []} />
      </div>

      {/* 5. LIVE AUDIT STREAM / RECENT PROGRESS UPDATES */}
      <RecentActivityList updates={data?.recentUpdates || []} />
    </div>
  );
}
