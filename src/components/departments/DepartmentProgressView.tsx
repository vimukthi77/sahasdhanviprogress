"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Layers,
  HardHat,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  UploadCloud,
} from "lucide-react";
import { formatPercent, getStatusColor } from "@/lib/utils";

interface DepartmentProgressViewProps {
  department: "Civil" | "Mechanical" | "Electrical";
}

export function DepartmentProgressView({ department }: DepartmentProgressViewProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchDepartmentData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/departments/${department.toLowerCase()}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartmentData();
  }, [department]);

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-ink-muted">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-cyan-400 rounded-full animate-spin mb-3" />
        <span>Loading {department} Department Dashboard...</span>
      </div>
    );
  }

  const { constructionStats, deliverableStats, items, deliverables } = data || {};
  const deptProgressKey =
    department === "Civil" ? "civilProgress" : department === "Mechanical" ? "mechanicalProgress" : "electricalProgress";

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-600 text-xs font-semibold uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            Engineering Department Operations
          </div>
          <h1 className="text-2xl font-semibold text-ink">{department} Department Progress</h1>
          <p className="text-xs text-ink-muted mt-1">
            Integrated overview of {department} field construction progress across all 71 equipment packages and master engineering deliverables.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/deliverables/${department.toLowerCase()}`}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-ink-soft border border-slate-200 text-xs font-semibold"
          >
            <FileText className="w-3.5 h-3.5 text-cyan-600" />
            {department} Deliverables Register
          </Link>
          <Link
            href="/admin/import-deliverables"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-blue hover:bg-brand-deep text-white text-xs font-semibold shadow-md"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            Import Master List
          </Link>
        </div>
      </div>

      {/* Dual Big Metrics (Construction vs Deliverables) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Module A – Physical Construction */}
        <div className="bg-gradient-to-br from-navy-900 to-navy-950 p-6 rounded-3xl border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center font-semibold">
                <HardHat className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-ink">Physical Construction Work</h3>
                <p className="text-xs text-ink-muted">71 Plant Equipment & Foundation Packages</p>
              </div>
            </div>
            <span className="text-2xl font-medium tabular-nums text-amber-600">
              {formatPercent(constructionStats?.avgProgress)}
            </span>
          </div>
          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden mb-4">
            <div
              className="bg-amber-400 h-full rounded-full transition-all duration-700"
              style={{ width: `${constructionStats?.avgProgress}%` }}
            />
          </div>
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="bg-navy-950 p-2 rounded-lg border border-slate-200/80">
              <span className="text-ink-muted text-[10px] block">Total</span>
              <strong className="text-ink">{constructionStats?.totalItems || 71}</strong>
            </div>
            <div className="bg-navy-950 p-2 rounded-lg border border-slate-200/80">
              <span className="text-emerald-600 text-[10px] block">Completed</span>
              <strong className="text-ink">{constructionStats?.completedCount || 0}</strong>
            </div>
            <div className="bg-navy-950 p-2 rounded-lg border border-slate-200/80">
              <span className="text-blue-600 text-[10px] block">In Progress</span>
              <strong className="text-ink">{constructionStats?.inProgressCount || 0}</strong>
            </div>
            <div className="bg-navy-950 p-2 rounded-lg border border-slate-200/80">
              <span className="text-red-600 text-[10px] block">Delayed</span>
              <strong className="text-ink">{constructionStats?.delayedCount || 0}</strong>
            </div>
          </div>
        </div>

        {/* Module B – Engineering Deliverables */}
        <div className="bg-gradient-to-br from-navy-900 to-navy-950 p-6 rounded-3xl border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center font-semibold">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-ink">Engineering Deliverables</h3>
                <p className="text-xs text-ink-muted">{department} Master Document Register</p>
              </div>
            </div>
            <span className="text-2xl font-medium tabular-nums text-emerald-600">
              {formatPercent(deliverableStats?.avgProgress)}
            </span>
          </div>
          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden mb-4">
            <div
              className="bg-emerald-400 h-full rounded-full transition-all duration-700"
              style={{ width: `${deliverableStats?.avgProgress}%` }}
            />
          </div>
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="bg-navy-950 p-2 rounded-lg border border-slate-200/80">
              <span className="text-ink-muted text-[10px] block">Total</span>
              <strong className="text-ink">{deliverableStats?.totalDeliverables || 0}</strong>
            </div>
            <div className="bg-navy-950 p-2 rounded-lg border border-slate-200/80">
              <span className="text-emerald-600 text-[10px] block">Approved</span>
              <strong className="text-ink">{deliverableStats?.approvedDeliverables || 0}</strong>
            </div>
            <div className="bg-navy-950 p-2 rounded-lg border border-slate-200/80">
              <span className="text-cyan-600 text-[10px] block">Under Review</span>
              <strong className="text-ink">{deliverableStats?.underReviewDeliverables || 0}</strong>
            </div>
            <div className="bg-navy-950 p-2 rounded-lg border border-slate-200/80">
              <span className="text-emerald-700 text-[10px] block">IFC</span>
              <strong className="text-ink">{deliverableStats?.ifcCount || 0}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Equipment Items Table Filtered to this Department Progress */}
      <div className="bg-navy-900/90 rounded-[22px] border border-white/90 shadow-soft overflow-hidden p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
          <div>
            <h3 className="text-base font-semibold text-ink">
              {department} Equipment & Package Construction Table
            </h3>
            <p className="text-xs text-ink-muted">
              Progress breakdown specifically for {department} scope on each of the 71 items
            </p>
          </div>
          <Link
            href="/plant/construction-items"
            className="text-xs text-brand-glow hover:underline font-semibold"
          >
            View All 71 Items →
          </Link>
        </div>

        <div className="overflow-x-auto max-h-[460px] custom-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-navy-950 z-10">
              <tr className="border-b border-slate-200/80 text-ink-muted font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">Item #</th>
                <th className="py-2.5 px-3">Equipment Description</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">{department} Progress</th>
                <th className="py-2.5 px-3 text-right">Overall Item</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {items?.slice(0, 30).map((it: any) => {
                const deptProg = it[deptProgressKey] || 0;
                return (
                  <tr key={it.itemNumber} className="hover:bg-navy-800/50">
                    <td className="py-2.5 px-3 font-mono font-semibold text-cyan-600">
                      #{it.itemNumberFormatted}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-ink">{it.name}</td>
                    <td className="py-2.5 px-3 text-ink-muted">{it.category}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-amber-600">
                      {formatPercent(deptProg)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-ink-soft">
                      {formatPercent(it.overallProgress)}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(it.status)}`}>
                        {it.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <Link
                        href={`/plant/construction-items/${it.itemNumber}`}
                        className="inline-flex items-center gap-1 text-[11px] text-brand-glow hover:underline"
                      >
                        WBS <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
