"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Clock } from "lucide-react";
import { formatPercent } from "@/lib/utils";

interface DelayedItemsTableProps {
  items: Array<{
    itemNumber: number;
    itemNumberFormatted: string;
    name: string;
    category: string;
    overallProgress: number;
    civilProgress: number;
    mechanicalProgress: number;
    electricalProgress: number;
    remarks: string;
  }>;
}

export function DelayedItemsTable({ items }: DelayedItemsTableProps) {
  if (!items || items.length === 0) {
    return (
      <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft">
        <h3 className="text-sm font-semibold text-ink flex items-center gap-2 mb-2">
          <AlertTriangle className="w-4 h-4 text-emerald-600" />
          Critical Delays & Attention Milestones
        </h3>
        <p className="text-xs text-ink-muted py-6 text-center">
          No critical delayed items detected. All construction packages progressing on schedule.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            Critical Delayed Equipment & Areas ({items.length})
          </h3>
          <p className="text-xs text-ink-muted">
            Items requiring immediate executive review or contractor acceleration
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200/80 text-ink-muted font-semibold uppercase tracking-wider text-[10px]">
              <th className="py-2.5 px-3">Item #</th>
              <th className="py-2.5 px-3">Equipment Name</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3 text-right">Civil</th>
              <th className="py-2.5 px-3 text-right">Mech</th>
              <th className="py-2.5 px-3 text-right">Elec</th>
              <th className="py-2.5 px-3 text-right">Overall</th>
              <th className="py-2.5 px-3">Remarks</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60">
            {items.map((it) => (
              <tr key={it.itemNumber} className="hover:bg-navy-800/50 transition-colors">
                <td className="py-3 px-3 font-mono font-semibold text-red-600">
                  #{it.itemNumberFormatted}
                </td>
                <td className="py-3 px-3 font-medium text-ink">{it.name}</td>
                <td className="py-3 px-3 text-ink-muted">{it.category}</td>
                <td className="py-3 px-3 text-right font-mono text-amber-600">
                  {formatPercent(it.civilProgress)}
                </td>
                <td className="py-3 px-3 text-right font-mono text-cyan-600">
                  {formatPercent(it.mechanicalProgress)}
                </td>
                <td className="py-3 px-3 text-right font-mono text-purple-600">
                  {formatPercent(it.electricalProgress)}
                </td>
                <td className="py-3 px-3 text-right font-mono font-semibold text-ink">
                  {formatPercent(it.overallProgress)}
                </td>
                <td className="py-3 px-3 text-red-700 max-w-xs truncate">{it.remarks}</td>
                <td className="py-3 px-3 text-center">
                  <Link
                    href={`/plant/construction-items/${it.itemNumber}`}
                    className="inline-flex items-center gap-1 text-[11px] text-brand-glow hover:underline font-semibold"
                  >
                    Details <ArrowRight className="w-3 h-3" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
