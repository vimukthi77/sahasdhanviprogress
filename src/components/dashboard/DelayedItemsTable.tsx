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
      <div className="bg-navy-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-2">
          <AlertTriangle className="w-4 h-4 text-emerald-400" />
          Critical Delays & Attention Milestones
        </h3>
        <p className="text-xs text-slate-400 py-6 text-center">
          No critical delayed items detected. All construction packages progressing on schedule.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-navy-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            Critical Delayed Equipment & Areas ({items.length})
          </h3>
          <p className="text-xs text-slate-400">
            Items requiring immediate executive review or contractor acceleration
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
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
          <tbody className="divide-y divide-slate-800/60">
            {items.map((it) => (
              <tr key={it.itemNumber} className="hover:bg-navy-800/50 transition-colors">
                <td className="py-3 px-3 font-mono font-bold text-red-400">
                  #{it.itemNumberFormatted}
                </td>
                <td className="py-3 px-3 font-medium text-white">{it.name}</td>
                <td className="py-3 px-3 text-slate-400">{it.category}</td>
                <td className="py-3 px-3 text-right font-mono text-amber-400">
                  {formatPercent(it.civilProgress)}
                </td>
                <td className="py-3 px-3 text-right font-mono text-cyan-400">
                  {formatPercent(it.mechanicalProgress)}
                </td>
                <td className="py-3 px-3 text-right font-mono text-purple-400">
                  {formatPercent(it.electricalProgress)}
                </td>
                <td className="py-3 px-3 text-right font-mono font-bold text-white">
                  {formatPercent(it.overallProgress)}
                </td>
                <td className="py-3 px-3 text-red-300/80 max-w-xs truncate">{it.remarks}</td>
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
