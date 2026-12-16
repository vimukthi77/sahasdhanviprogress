"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  HardHat,
  FileText,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  ArrowRight,
  User,
} from "lucide-react";
import { formatPercent, formatDate, getStatusColor } from "@/lib/utils";

export default function MyWorkDashboardPage() {
  const [user, setUser] = useState<any>({ name: "Kasun Silva", department: "Civil" });
  const [activities, setActivities] = useState<any[]>([]);
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick Update State
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [newProgress, setNewProgress] = useState<number>(0);
  const [remarks, setRemarks] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchMyWork = async () => {
    try {
      setLoading(true);
      // Fetch user activities
      const actRes = await fetch("/api/construction/activities");
      if (actRes.ok) {
        const actData = await actRes.json();
        setActivities(actData.activities?.slice(0, 15) || []);
      }

      // Fetch deliverables
      const delivRes = await fetch("/api/deliverables");
      if (delivRes.ok) {
        const delivData = await delivRes.json();
        setDeliverables(delivData.deliverables?.slice(0, 15) || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyWork();
  }, []);

  const handleQuickUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;

    setIsSaving(true);
    try {
      if (selectedTask.targetType === "activity") {
        await fetch("/api/construction/activities", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            activityId: selectedTask._id,
            completionPercentage: newProgress,
            remarks,
          }),
        });
      } else {
        await fetch(`/api/deliverables/${selectedTask._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            progressPercentage: newProgress,
            remarks,
          }),
        });
      }

      setSelectedTask(null);
      await fetchMyWork();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const pendingActivities = activities.filter((a) => a.completionPercentage < 100);
  const completedActivities = activities.filter((a) => a.completionPercentage >= 100);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-900 to-navy-950 p-6 rounded-3xl border border-slate-200/80 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-600 text-xs font-semibold uppercase tracking-wider mb-1">
            <CheckSquare className="w-4 h-4" />
            Engineer Workspace
          </div>
          <h1 className="text-2xl font-semibold text-ink">My Assigned Scope & Work Queue</h1>
          <p className="text-xs text-ink-muted mt-1">
            Fast-track task management for responsible site engineers and document leads. Update progress directly without deep navigation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-navy-950/80 border border-slate-200/80 text-xs">
            <span className="text-ink-muted block text-[10px]">Active Scope:</span>
            <span className="font-semibold text-ink">{pendingActivities.length} Pending Tasks</span>
          </div>
        </div>
      </div>

      {/* Grid: My Construction Activities & My Assigned Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Construction Activities */}
        <div className="bg-navy-900/90 rounded-[22px] border border-white/90 shadow-soft p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
            <div>
              <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
                <HardHat className="w-4 h-4 text-amber-600" />
                My Construction Activities ({pendingActivities.length} pending)
              </h3>
              <p className="text-xs text-ink-muted">Site preparation, concrete foundations, equipment erection</p>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[500px] overflow-y-auto custom-scrollbar">
            {activities.length === 0 ? (
              <p className="text-xs text-ink-muted py-6 text-center">No assigned construction activities.</p>
            ) : (
              activities.map((act) => (
                <div
                  key={act._id}
                  className="p-3.5 bg-navy-950/70 border border-slate-200/80 hover:border-slate-200 rounded-xl text-xs space-y-2 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-[10px] text-cyan-600 font-semibold block">
                        Item #{act.itemNumber} [{act.department}]
                      </span>
                      <h4 className="font-semibold text-ink text-xs mt-0.5">{act.name}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(act.status)}`}>
                      {act.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-ink-muted text-[11px]">
                    <div className="flex items-center gap-2">
                      <span>Weight: <strong className="text-ink">{act.weight}%</strong></span>
                      <span>•</span>
                      <span>Progress: <strong className="text-cyan-600">{formatPercent(act.completionPercentage)}</strong></span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedTask({ ...act, targetType: "activity" });
                        setNewProgress(act.completionPercentage || 0);
                        setRemarks(act.remarks || "");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-brand-blue hover:bg-brand-deep text-white font-semibold text-[11px]"
                    >
                      Update
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Engineering Deliverables */}
        <div className="bg-navy-900/90 rounded-[22px] border border-white/90 shadow-soft p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
            <div>
              <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                My Assigned Documents ({deliverables.length})
              </h3>
              <p className="text-xs text-ink-muted">Master deliverable drawings, specs, and calculations</p>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[500px] overflow-y-auto custom-scrollbar">
            {deliverables.length === 0 ? (
              <p className="text-xs text-ink-muted py-6 text-center">No assigned deliverables.</p>
            ) : (
              deliverables.map((doc) => (
                <div
                  key={doc._id}
                  className="p-3.5 bg-navy-950/70 border border-slate-200/80 hover:border-slate-200 rounded-xl text-xs space-y-2 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-[10px] text-cyan-600 font-semibold block">
                        {doc.documentNumber} ({doc.department})
                      </span>
                      <h4 className="font-semibold text-ink text-xs mt-0.5">{doc.name}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(doc.status)}`}>
                      {doc.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-ink-muted text-[11px]">
                    <div className="flex items-center gap-2">
                      <span>Rev: <strong className="text-ink">{doc.currentRevision || "Rev 0"}</strong></span>
                      <span>•</span>
                      <span>Progress: <strong className="text-emerald-600">{formatPercent(doc.progressPercentage)}</strong></span>
                    </div>

                    <Link
                      href={`/deliverables/${doc._id}`}
                      className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-ink-soft border border-slate-200 font-semibold text-[11px]"
                    >
                      Revisions →
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Fast Update Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-float space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200/80">
              <div>
                <span className="text-[10px] font-semibold text-cyan-600 uppercase tracking-wider">
                  Fast Progress Entry
                </span>
                <h3 className="text-base font-semibold text-ink">{selectedTask.name}</h3>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-ink-muted hover:text-ink text-lg p-1"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleQuickUpdate} className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-ink-soft">Completion Percentage</span>
                  <span className="font-mono font-semibold text-cyan-600 text-sm">{newProgress}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={newProgress}
                  onChange={(e) => setNewProgress(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>

              <div>
                <label className="text-ink-soft font-medium block mb-1">
                  Progress Verification Note / Daily Log
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter details on work completed today, inspection sign-off..."
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedTask(null)}
                  className="px-4 py-2 text-ink-muted hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-brand-blue hover:bg-brand-deep text-white font-semibold rounded-xl"
                >
                  {isSaving ? "Saving..." : "Log Progress"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
