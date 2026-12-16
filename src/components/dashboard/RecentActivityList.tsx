"use client";

import React from "react";
import { Clock, User, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface RecentActivityListProps {
  updates: Array<{
    _id: string;
    targetIdentifier: string;
    department?: string;
    userName: string;
    userRole: string;
    fieldChanged: string;
    previousValue: any;
    newValue: any;
    remarks: string;
    timestamp: string;
  }>;
}

export function RecentActivityList({ updates }: RecentActivityListProps) {
  if (!updates || updates.length === 0) {
    return (
      <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft">
        <h3 className="text-sm font-semibold text-ink mb-2 flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-600" />
          Live Construction Audit Stream
        </h3>
        <p className="text-xs text-ink-muted py-6 text-center">
          No recent activity logs recorded. Real-time updates will appear here when engineers log progress.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-600" />
            Live Audit Stream & Recent Progress Logs
          </h3>
          <p className="text-xs text-ink-muted">
            Immutable tracking of who updated what, when, and reasons
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {updates.map((log) => (
          <div
            key={log._id}
            className="p-3 rounded-xl bg-navy-950/60 border border-slate-200/80 hover:border-slate-200 transition-colors flex items-start justify-between gap-3 text-xs"
          >
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-cyan-600 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="font-semibold text-ink flex items-center gap-2">
                  <span>{log.targetIdentifier}</span>
                  {log.department && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 text-ink-soft">
                      {log.department}
                    </span>
                  )}
                </div>
                <p className="text-ink-soft mt-0.5">{log.remarks}</p>
                <div className="mt-1 flex items-center gap-3 text-[11px] text-ink-muted">
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {log.userName} ({log.userRole?.replace("_", " ")})
                  </span>
                  <span>•</span>
                  <span>
                    Changed {log.fieldChanged}: {String(log.previousValue)} →{" "}
                    <span className="text-emerald-600 font-semibold">{String(log.newValue)}</span>
                  </span>
                </div>
              </div>
            </div>

            <span className="text-[10px] font-mono text-ink-muted shrink-0">
              {formatDate(log.timestamp)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
