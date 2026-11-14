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
      <div className="bg-gradient-to-r from-navy-900 via-navy-900 to-navy-950 p-6 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
            <CheckSquare className="w-4 h-4" />
            Engineer Workspace
          </div>
          <h1 className="text-2xl font-black text-white">My Assigned Scope & Work Queue</h1>
          <p className="text-xs text-slate-400 mt-1">
            Fast-track task management for responsible site engineers and document leads. Update progress directly without deep navigation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-navy-950/80 border border-slate-800 text-xs">
            <span className="text-slate-400 block text-[10px]">Active Scope:</span>
            <span className="font-bold text-white">{pendingActivities.length} Pending Tasks</span>
          </div>
        </div>
      </div>

      {/* Grid: My Construction Activities & My Assigned Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Construction Activities */}
        <div className="bg-navy-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <HardHat className="w-4 h-4 text-amber-400" />
                My Construction Activities ({pendingActivities.length} pending)
              </h3>
              <p className="text-xs text-slate-400">Site preparation, concrete foundations, equipment erection</p>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[500px] overflow-y-auto custom-scrollbar">
            {activities.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No assigned construction activities.</p>
            ) : (
              activities.map((act) => (
                <div
                  key={act._id}
                  className="p-3.5 bg-navy-950/70 border border-slate-800/80 hover:border-slate-700 rounded-xl text-xs space-y-2 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-[10px] text-cyan-400 font-bold block">
                        Item #{act.itemNumber} [{act.department}]
                      </span>
                      <h4 className="font-bold text-white text-xs mt-0.5">{act.name}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(act.status)}`}>
                      {act.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-400 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span>Weight: <strong className="text-white">{act.weight}%</strong></span>
                      <span>•</span>
                      <span>Progress: <strong className="text-cyan-400">{formatPercent(act.completionPercentage)}</strong></span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedTask({ ...act, targetType: "activity" });
                        setNewProgress(act.completionPercentage || 0);
                        setRemarks(act.remarks || "");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-brand-blue hover:bg-blue-600 text-white font-semibold text-[11px]"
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
        <div className="bg-navy-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                My Assigned Documents ({deliverables.length})
              </h3>
              <p className="text-xs text-slate-400">Master deliverable drawings, specs, and calculations</p>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[500px] overflow-y-auto custom-scrollbar">
            {deliverables.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No assigned deliverables.</p>
            ) : (
              deliverables.map((doc) => (
                <div
                  key={doc._id}
                  className="p-3.5 bg-navy-950/70 border border-slate-800/80 hover:border-slate-700 rounded-xl text-xs space-y-2 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-[10px] text-cyan-400 font-bold block">
                        {doc.documentNumber} ({doc.department})
                      </span>
                      <h4 className="font-bold text-white text-xs mt-0.5">{doc.name}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(doc.status)}`}>
                      {doc.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-400 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span>Rev: <strong className="text-white">{doc.currentRevision || "Rev 0"}</strong></span>
                      <span>•</span>
                      <span>Progress: <strong className="text-emerald-400">{formatPercent(doc.progressPercentage)}</strong></span>
                    </div>

                    <Link
                      href={`/deliverables/${doc._id}`}
                      className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-200 border border-slate-700 font-semibold text-[11px]"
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
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                  Fast Progress Entry
                </span>
                <h3 className="text-base font-bold text-white">{selectedTask.name}</h3>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-slate-400 hover:text-white text-lg p-1"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleQuickUpdate} className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Completion Percentage</span>
                  <span className="font-mono font-bold text-cyan-400 text-sm">{newProgress}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={newProgress}
                  onChange={(e) => setNewProgress(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              <div>
                <label className="text-slate-300 font-medium block mb-1">
                  Progress Verification Note / Daily Log
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter details on work completed today, inspection sign-off..."
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-700 rounded-xl text-white"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedTask(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-brand-blue hover:bg-blue-600 text-white font-bold rounded-xl"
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
