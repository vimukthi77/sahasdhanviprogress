"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { KPICards } from "@/components/dashboard/KPICards";
import { DepartmentComparisonChart } from "@/components/dashboard/DepartmentComparisonChart";
import { DelayedItemsTable } from "@/components/dashboard/DelayedItemsTable";
import { RecentActivityList } from "@/components/dashboard/RecentActivityList";
import {
  AnnotatedPlant,
  SiteStatusCard,
  SummaryRow,
  SectionHeading,
} from "@/components/dashboard/HeroOverview";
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
      <div className="w-full aspect-[16/9] bg-white/60 rounded-[28px] border border-white flex flex-col items-center justify-center text-ink-muted gap-3">
        <div className="w-9 h-9 border-[3px] border-cyan-200 border-t-cyan-600 rounded-full animate-spin" />
        <span className="text-xs">Loading 3D digital twin…</span>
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
      <div className="flex flex-col items-center justify-center min-h-[600px] text-ink-muted gap-4">
        <div className="w-10 h-10 border-[3px] border-cyan-200 border-t-cyan-600 rounded-full animate-spin" />
        <p className="text-sm">Loading project data for Sahasdhanvi 350 MW CCPP…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-white/80 border border-red-200 rounded-3xl text-center max-w-xl mx-auto my-12 shadow-soft">
        <p className="text-red-600 font-semibold mb-2">We couldn't reach the project database</p>
        <p className="text-xs text-ink-muted mb-5">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-brand-blue hover:bg-brand-deep text-white rounded-full text-xs font-semibold"
        >
          Try again
        </button>
      </div>
    );
  }

  const delayed = data?.delayedItems || [];
  const topDelayed = delayed[0];

  return (
    <div className="space-y-10 pb-16 animate-fade-up">
      {/* 1. HERO – reference-style overview: status card + annotated plant + summary cards */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Combined Cycle Power Plant · EPC progress</p>
            <h1 className="mt-1 text-2xl md:text-[32px] font-semibold tracking-tight text-ink leading-tight">
              Sahasdhanvi 350 MW CCPP
            </h1>
            <p className="text-[13px] text-ink-muted mt-1 max-w-2xl">
              One place to follow the physical construction of all 71 equipment packages and the Civil, Mechanical
              and Electrical engineering deliverables.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* View mode switch */}
            <div className="flex p-1 rounded-full bg-white/55 border border-white/80 shadow-pill text-[12px]">
              <button
                onClick={() => setHeroMode("render")}
                className={`px-4 py-1.5 rounded-full transition-all ${
                  heroMode === "render" ? "bg-white text-ink font-semibold shadow-pill" : "text-ink-muted hover:text-ink"
                }`}
              >
                Plant render
              </button>
              <button
                onClick={() => setHeroMode("interactive-3d")}
                className={`px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
                  heroMode === "interactive-3d" ? "bg-white text-ink font-semibold shadow-pill" : "text-ink-muted hover:text-ink"
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                3D build animation
              </button>
            </div>

            <button
              onClick={fetchDashboardData}
              className="w-9 h-9 rounded-full bg-white/55 border border-white/80 shadow-pill text-ink-muted hover:text-ink hover:bg-white flex items-center justify-center transition-colors"
              title="Refresh all dashboard figures"
              aria-label="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-5 items-start">
          <SiteStatusCard kpis={data?.kpis} delayedItems={delayed} />

          <div className="space-y-3">
            {heroMode === "render" ? (
              <AnnotatedPlant
                alert={
                  topDelayed
                    ? {
                        title: `Delayed · #${topDelayed.itemNumberFormatted}`,
                        message: `${topDelayed.name} is at ${Number(topDelayed.overallProgress || 0).toFixed(1)}% – review recommended.`,
                        href: `/plant/construction-items/${topDelayed.itemNumber}`,
                      }
                    : null
                }
              />
            ) : (
              <div className="rounded-[28px] overflow-hidden">
                <Plant3DViewerDynamic items={plotItems as any} initialBuildProgress={0} autoplayBuild={true} />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex flex-wrap gap-2 text-[12px]">
                <span className="chip bg-white/70 border border-white text-ink-soft py-1 px-3">
                  Capacity <strong className="font-semibold text-ink">350 MW</strong>
                </span>
                <span className="chip bg-white/70 border border-white text-ink-soft py-1 px-3">
                  Configuration <strong className="font-semibold text-ink">1 GT + 1 HRSG + 1 ST</strong>
                </span>
                <span className="chip bg-white/70 border border-white text-ink-soft py-1 px-3">
                  Evacuation <strong className="font-semibold text-ink">220 kV switchyard</strong>
                </span>
              </div>
              <div className="flex items-center gap-4 text-[12px]">
                {heroMode === "render" && (
                  <button
                    onClick={() => setHeroMode("interactive-3d")}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-blue hover:bg-brand-deep text-white font-medium transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" /> Play ground-to-build animation
                  </button>
                )}
                <Link href="/plant/3d-view" className="text-brand-glow hover:underline font-medium">
                  Full 3D model explorer →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {data?.kpis && <SummaryRow kpis={data.kpis} delayedCount={delayed.length} />}
      </section>

      {/* 2. DETAILED KPI CARDS (MODULE A & MODULE B) */}
      {data?.kpis && (
        <section>
          <SectionHeading
            icon={Layers}
            title="Progress in detail"
            description="Construction progress by department and the status of engineering documents"
          />
          <KPICards kpis={data.kpis} />
        </section>
      )}

      {/* 3. INTERACTIVE PLOT PLAN SITE WORKSPACE */}
      <section>
        <SectionHeading
          icon={MapPin}
          title="Plot plan – 71 equipment items"
          description="Click any numbered marker on the site drawing to see that item's progress"
          action={
            <Link href="/admin/plot-plan" className="text-[12px] text-brand-glow hover:underline font-medium">
              Calibrate marker positions →
            </Link>
          }
        />
        <InteractivePlotPlan items={plotItems} />
      </section>

      {/* 4. DEPARTMENT COMPARISON CHARTS & DELAYED MILESTONES */}
      <section>
        <SectionHeading
          icon={HardHat}
          title="Departments & delays"
          description="Compare departments side by side and see which items need attention"
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {data?.departmentComparison && <DepartmentComparisonChart data={data.departmentComparison} />}
          <DelayedItemsTable items={delayed} />
        </div>
      </section>

      {/* 5. LIVE AUDIT STREAM / RECENT PROGRESS UPDATES */}
      <section>
        <RecentActivityList updates={data?.recentUpdates || []} />
      </section>
    </div>
  );
}
