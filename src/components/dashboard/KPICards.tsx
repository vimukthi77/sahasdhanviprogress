"use client";

import React from "react";
import {
  HardHat,
  Layers,
  FileCheck2,
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText,
  Activity,
  Truck,
  TrendingUp,
} from "lucide-react";
import { formatPercent } from "@/lib/utils";

interface KPICardsProps {
  kpis: {
    construction: {
      overallProgress: number;
      civilProgress: number;
      mechanicalProgress: number;
      electricalProgress: number;
      totalItems: number;
      completedItems: number;
      inProgressItems: number;
      delayedItems: number;
      notStartedItems: number;
    };
    deliverables: {
      overallProgress: number;
      totalDeliverables: number;
      approvedDocs: number;
      underReviewDocs: number;
      revisionReqDocs: number;
      pendingDocs: number;
      ifcDocs: number;
    };
    procurement?: {
      total: number;
      deliveredToSite: number;
      shipped: number;
    };
  };
}

export function KPICards({ kpis }: KPICardsProps) {
  const { construction, deliverables, procurement } = kpis;

  return (
    <div className="space-y-6">
      {/* MODULE A – CONSTRUCTION KPIs */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-ink-muted uppercase tracking-widest flex items-center gap-2">
            <HardHat className="w-4 h-4 text-cyan-600" />
            Module A: Physical Construction Progress (71 Items)
          </h2>
          <span className="text-xs text-ink-muted">Live dynamic weights calculation</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Overall Construction Progress */}
          <div className="bg-gradient-to-br from-navy-900 via-navy-900 to-navy-950 p-5 rounded-2xl border border-slate-200/80 shadow-soft relative overflow-hidden group hover:border-blue-500/40 transition-all">
            <div className="absolute right-0 top-0 translate-x-2 -translate-y-2 w-24 h-24 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-all" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-muted">Overall Construction</span>
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-brand-glow flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-medium text-ink tabular-nums tracking-tight">
                {formatPercent(construction.overallProgress)}
              </span>
              <span className="text-xs text-emerald-600 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" /> +1.4% wk
              </span>
            </div>
            {/* Progress Bar */}
            <div className="mt-3 w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-600 to-cyan-400 h-full rounded-full transition-all duration-700"
                style={{ width: `${construction.overallProgress}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-muted">
              <span>{construction.completedItems} Completed</span>
              <span>{construction.inProgressItems} In Progress</span>
              <span className="text-red-600 font-medium">{construction.delayedItems} Delayed</span>
            </div>
          </div>

          {/* Civil Department Progress */}
          <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft relative overflow-hidden group hover:border-amber-500/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-600">Civil Progress (35%)</span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-medium text-ink tabular-nums tracking-tight">
                {formatPercent(construction.civilProgress)}
              </span>
            </div>
            <div className="mt-3 w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-700"
                style={{ width: `${construction.civilProgress}%` }}
              />
            </div>
            <div className="mt-2.5 text-[11px] text-ink-muted flex justify-between">
              <span>Piling, Rebar & Concrete</span>
              <span className="text-ink-soft font-medium">Foundations</span>
            </div>
          </div>

          {/* Mechanical Department Progress */}
          <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft relative overflow-hidden group hover:border-cyan-500/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-cyan-600">Mechanical Progress (40%)</span>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-medium text-ink tabular-nums tracking-tight">
                {formatPercent(construction.mechanicalProgress)}
              </span>
            </div>
            <div className="mt-3 w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-cyan-500 h-full rounded-full transition-all duration-700"
                style={{ width: `${construction.mechanicalProgress}%` }}
              />
            </div>
            <div className="mt-2.5 text-[11px] text-ink-muted flex justify-between">
              <span>Tanks, GT, ST, HRSG, Pumps</span>
              <span className="text-ink-soft font-medium">Installation</span>
            </div>
          </div>

          {/* Electrical Department Progress */}
          <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft relative overflow-hidden group hover:border-purple-500/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-purple-600">Electrical Progress (25%)</span>
              <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-600 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-medium text-ink tabular-nums tracking-tight">
                {formatPercent(construction.electricalProgress)}
              </span>
            </div>
            <div className="mt-3 w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-purple-500 h-full rounded-full transition-all duration-700"
                style={{ width: `${construction.electricalProgress}%` }}
              />
            </div>
            <div className="mt-2.5 text-[11px] text-ink-muted flex justify-between">
              <span>Switchyard, Transformers, 220kV</span>
              <span className="text-ink-soft font-medium">Cabling</span>
            </div>
          </div>
        </div>
      </div>

      {/* MODULE B – ENGINEERING DELIVERABLES KPIs */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-ink-muted uppercase tracking-widest flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600" />
            Module B: Engineering Documents & Master Deliverables (Civil, Mech, Elec)
          </h2>
          <span className="text-xs text-ink-muted">Independent revision tracking</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Overall Deliverables Progress */}
          <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft group hover:border-emerald-500/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-muted">Deliverables Overall</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                <FileCheck2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-medium text-ink tabular-nums tracking-tight">
                {formatPercent(deliverables.overallProgress)}
              </span>
            </div>
            <div className="mt-3 w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-700"
                style={{ width: `${deliverables.overallProgress}%` }}
              />
            </div>
            <div className="mt-2.5 text-[11px] text-ink-muted flex justify-between">
              <span>{deliverables.totalDeliverables} Total Documents</span>
              <span className="text-emerald-600 font-semibold">{deliverables.approvedDocs} Approved</span>
            </div>
          </div>

          {/* Approved & IFC */}
          <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft group hover:border-blue-500/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-muted">Issued for Construction (IFC)</span>
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-600 flex items-center justify-center">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-medium text-ink tabular-nums tracking-tight">
                {deliverables.ifcDocs}
              </span>
              <span className="text-xs text-ink-muted ml-2">documents ready</span>
            </div>
            <div className="mt-4 text-[11px] text-ink-muted flex justify-between">
              <span>Approved by Client:</span>
              <span className="text-ink font-semibold">{deliverables.approvedDocs}</span>
            </div>
          </div>

          {/* Under Review */}
          <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft group hover:border-cyan-500/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-muted">Under Client / Internal Review</span>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-medium text-ink tabular-nums tracking-tight">
                {deliverables.underReviewDocs}
              </span>
              <span className="text-xs text-ink-muted ml-2">awaiting feedback</span>
            </div>
            <div className="mt-4 text-[11px] text-ink-muted flex justify-between">
              <span>Pending Submission:</span>
              <span className="text-ink font-semibold">{deliverables.pendingDocs}</span>
            </div>
          </div>

          {/* Revisions Required */}
          <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft group hover:border-red-500/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-red-600">Comments Received / Rev Req</span>
              <div className="w-8 h-8 rounded-lg bg-red-500/15 text-red-600 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-medium text-red-600 tabular-nums tracking-tight">
                {deliverables.revisionReqDocs}
              </span>
              <span className="text-xs text-ink-muted ml-2">need revision update</span>
            </div>
            <div className="mt-4 text-[11px] text-ink-muted flex justify-between">
              <span>Target DTS Turnaround:</span>
              <span className="text-ink-soft font-semibold">5 Days</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
