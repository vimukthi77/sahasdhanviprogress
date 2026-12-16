"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  HardHat,
  Layers,
  Activity,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Sliders,
  Plus,
  Truck,
  FileText,
  User,
  Calendar,
  Save,
  MapPin,
  Box,
} from "lucide-react";
import { formatPercent, formatDate, getStatusColor } from "@/lib/utils";

export default function ConstructionItemDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"activities" | "procurement" | "weights" | "audit">("activities");
  const [selectedDept, setSelectedDept] = useState<"Civil" | "Mechanical" | "Electrical">("Civil");

  // Edit Activity Modal State
  const [editingActivity, setEditingActivity] = useState<any>(null);
  const [compPercentage, setCompPercentage] = useState<number>(0);
  const [activityRemarks, setActivityRemarks] = useState<string>("");
  const [actualMandays, setActualMandays] = useState<number>(0);
  const [isUpdating, setIsUpdating] = useState(false);

  // Department Weights Configuration State
  const [deptWeights, setDeptWeights] = useState({ civil: 35, mechanical: 40, electrical: 25 });
  const [weightError, setWeightError] = useState<string | null>(null);
  const [isSavingWeights, setIsSavingWeights] = useState(false);

  // New Activity State
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [newActivityName, setNewActivityName] = useState("");
  const [newActivityWeight, setNewActivityWeight] = useState(10);

  const fetchItemData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/construction/items/${id}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.item?.departmentWeights) {
          setDeptWeights(json.item.departmentWeights);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchItemData();
  }, [id]);

  const handleUpdateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingActivity) return;

    setIsUpdating(true);
    try {
      const res = await fetch("/api/construction/activities", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activityId: editingActivity._id,
          completionPercentage: compPercentage,
          remarks: activityRemarks,
          actualMandays,
        }),
      });

      if (res.ok) {
        setEditingActivity(null);
        await fetchItemData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveWeights = async (e: React.FormEvent) => {
    e.preventDefault();
    const sum = Number(deptWeights.civil) + Number(deptWeights.mechanical) + Number(deptWeights.electrical);
    if (Math.abs(sum - 100) > 0.01) {
      setWeightError(`Weights must total 100%. Current sum: ${sum}%`);
      return;
    }
    setWeightError(null);
    setIsSavingWeights(true);

    try {
      const res = await fetch(`/api/construction/items/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departmentWeights: deptWeights,
          remarks: "Configured department weight allocation",
        }),
      });
      if (res.ok) {
        await fetchItemData();
        setActiveTab("activities");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingWeights(false);
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivityName || !data?.item) return;

    try {
      const res = await fetch("/api/construction/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: data.item._id,
          department: selectedDept,
          name: newActivityName,
          weight: newActivityWeight,
          order: 99,
        }),
      });
      if (res.ok) {
        setShowAddActivity(false);
        setNewActivityName("");
        await fetchItemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-ink-muted">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-cyan-400 rounded-full animate-spin mb-3" />
        <span>Loading Equipment Package Details...</span>
      </div>
    );
  }

  if (!data?.item) {
    return (
      <div className="p-8 text-center bg-navy-900 border border-slate-200/80 rounded-2xl max-w-lg mx-auto my-12">
        <p className="text-ink font-semibold mb-2">Item Not Found</p>
        <Link href="/plant/construction-items" className="text-xs text-brand-glow hover:underline">
          ← Return to 71 Equipment Items
        </Link>
      </div>
    );
  }

  const { item, activities, procurement, auditLogs } = data;
  const currentDeptActivities =
    selectedDept === "Civil"
      ? activities?.civil || []
      : selectedDept === "Mechanical"
      ? activities?.mechanical || []
      : activities?.electrical || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Back and Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/plant/construction-items"
          className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to 71 Equipment Registry
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/plant/plot-plan"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 border border-slate-200/80 text-xs text-ink-soft hover:text-ink"
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-600" />
            Plot Plan
          </Link>
          <Link
            href="/plant/3d-view"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 border border-slate-200/80 text-xs text-ink-soft hover:text-ink"
          >
            <Box className="w-3.5 h-3.5 text-cyan-600" />
            3D Model
          </Link>
        </div>
      </div>

      {/* Main Item Header Card */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-900 to-navy-950 p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-float relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md bg-blue-500/20 text-cyan-700 font-mono font-semibold text-xs border border-blue-500/30">
                Item #{item.itemNumberFormatted}
              </span>
              <span className="text-xs text-ink-muted uppercase tracking-wider font-semibold">
                {item.category}
              </span>
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${getStatusColor(item.status)}`}>
                {item.status}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-semibold text-ink tracking-tight">
              {item.name}
            </h1>
            <p className="text-xs text-ink-muted mt-1 max-w-2xl">{item.description}</p>

            {/* Dimension badges */}
            <div className="flex flex-wrap gap-2.5 mt-4 text-xs">
              <div className="px-3 py-1 rounded-lg bg-navy-950/80 border border-slate-200/80 text-ink-soft">
                <span className="text-ink-muted">Qty:</span> <strong className="text-ink">{item.quantity}</strong>
              </div>
              {item.capacity && (
                <div className="px-3 py-1 rounded-lg bg-navy-950/80 border border-slate-200/80 text-ink-soft">
                  <span className="text-ink-muted">Size / Vol:</span> <strong className="text-ink">{item.capacity}</strong>
                </div>
              )}
              {item.diameter && (
                <div className="px-3 py-1 rounded-lg bg-navy-950/80 border border-slate-200/80 text-ink-soft">
                  <span className="text-ink-muted">Diameter:</span> <strong className="text-ink">{item.diameter}</strong>
                </div>
              )}
              {item.height && (
                <div className="px-3 py-1 rounded-lg bg-navy-950/80 border border-slate-200/80 text-ink-soft">
                  <span className="text-ink-muted">Height:</span> <strong className="text-ink">{item.height}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Circular / Large Progress Block */}
          <div className="flex items-center gap-4 bg-navy-950/80 p-5 rounded-2xl border border-slate-200/80 shrink-0">
            <div className="text-right">
              <div className="text-[11px] text-ink-muted uppercase tracking-wider font-semibold">
                Overall Item Progress
              </div>
              <div className="text-3xl font-medium text-ink tabular-nums mt-0.5">
                {formatPercent(item.overallProgress)}
              </div>
              <div className="text-[10px] text-ink-muted mt-1">
                Wtd: C:{item.departmentWeights?.civil}% • M:{item.departmentWeights?.mechanical}% • E:{item.departmentWeights?.electrical}%
              </div>
            </div>
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-cyan-600 transition-all duration-700"
                  strokeDasharray={`${item.overallProgress || 0}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Department Progress Comparison Sub-Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-200/80">
          {/* Civil */}
          <div className="bg-navy-950/50 p-3.5 rounded-xl border border-slate-200/80">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-amber-600 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Civil Construction ({item.departmentWeights?.civil}%)
              </span>
              <span className="font-mono text-ink font-semibold">
                {formatPercent(item.civilProgress)}
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div className="bg-amber-400 h-full rounded-full" style={{ width: `${item.civilProgress}%` }} />
            </div>
          </div>

          {/* Mechanical */}
          <div className="bg-navy-950/50 p-3.5 rounded-xl border border-slate-200/80">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-cyan-600 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                Mechanical Installation ({item.departmentWeights?.mechanical}%)
              </span>
              <span className="font-mono text-ink font-semibold">
                {formatPercent(item.mechanicalProgress)}
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div className="bg-cyan-400 h-full rounded-full" style={{ width: `${item.mechanicalProgress}%` }} />
            </div>
          </div>

          {/* Electrical */}
          <div className="bg-navy-950/50 p-3.5 rounded-xl border border-slate-200/80">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-purple-600 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                Electrical & Instrumentation ({item.departmentWeights?.electrical}%)
              </span>
              <span className="font-mono text-ink font-semibold">
                {formatPercent(item.electricalProgress)}
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div className="bg-purple-400 h-full rounded-full" style={{ width: `${item.electricalProgress}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
        <button
          onClick={() => setActiveTab("activities")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "activities"
              ? "bg-brand-blue text-white shadow-md "
              : "text-ink-muted hover:text-ink hover:bg-navy-900"
          }`}
        >
          Construction Work Breakdown (WBS)
        </button>
        <button
          onClick={() => setActiveTab("procurement")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "procurement"
              ? "bg-brand-blue text-white shadow-md "
              : "text-ink-muted hover:text-ink hover:bg-navy-900"
          }`}
        >
          Procurement & Shipment
        </button>
        <button
          onClick={() => setActiveTab("weights")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "weights"
              ? "bg-brand-blue text-white shadow-md "
              : "text-ink-muted hover:text-ink hover:bg-navy-900"
          }`}
        >
          Department Weights Config
        </button>
        <button
          onClick={() => setActiveTab("audit")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "audit"
              ? "bg-brand-blue text-white shadow-md "
              : "text-ink-muted hover:text-ink hover:bg-navy-900"
          }`}
        >
          Update History ({auditLogs?.length || 0})
        </button>
      </div>

      {/* TAB CONTENT: ACTIVITIES WBS */}
      {activeTab === "activities" && (
        <div className="space-y-4">
          {/* Department Selector */}
          <div className="flex items-center justify-between">
            <div className="flex bg-navy-900 p-1 rounded-xl border border-slate-200/80 text-xs">
              {(["Civil", "Mechanical", "Electrical"] as const).map((dept) => (
                <button
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
                  className={`px-4 py-1.5 rounded-lg font-semibold transition-colors ${
                    selectedDept === dept
                      ? dept === "Civil"
                        ? "bg-amber-600 text-white"
                        : dept === "Mechanical"
                        ? "bg-cyan-600 text-white"
                        : "bg-purple-600 text-white"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {dept} Activities ({dept === "Civil" ? activities?.civil?.length || 0 : dept === "Mechanical" ? activities?.mechanical?.length || 0 : activities?.electrical?.length || 0})
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowAddActivity(!showAddActivity)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-ink-soft border border-slate-200 text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-600" />
              Add Activity to {selectedDept}
            </button>
          </div>

          {/* Add Activity Form */}
          {showAddActivity && (
            <form
              onSubmit={handleAddActivity}
              className="bg-navy-900/90 p-4 rounded-[22px] border border-blue-500/30 flex flex-wrap items-center gap-3 animate-in fade-in"
            >
              <input
                type="text"
                placeholder="Activity Name (e.g. Foundation Grouting)"
                value={newActivityName}
                onChange={(e) => setNewActivityName(e.target.value)}
                required
                className="flex-1 min-w-[200px] px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-xs text-ink"
              />
              <div className="flex items-center gap-2">
                <span className="text-xs text-ink-muted">Weight (%):</span>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={newActivityWeight}
                  onChange={(e) => setNewActivityWeight(Number(e.target.value))}
                  className="w-20 px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-xs text-ink text-right"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-brand-blue hover:bg-brand-deep text-white text-xs font-semibold rounded-xl"
              >
                Save Activity
              </button>
              <button
                type="button"
                onClick={() => setShowAddActivity(false)}
                className="px-3 py-2 text-ink-muted hover:text-ink text-xs"
              >
                Cancel
              </button>
            </form>
          )}

          {/* Activities Table */}
          <div className="bg-navy-900/90 rounded-[22px] border border-white/90 shadow-soft overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 text-ink-muted font-semibold uppercase tracking-wider text-[10px] bg-navy-950/60">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Activity Description</th>
                  <th className="py-3 px-4 text-center">Weight</th>
                  <th className="py-3 px-4 text-center">Progress</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4">Assigned Engineer</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {currentDeptActivities.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-ink-muted">
                      No activities configured for this department yet.
                    </td>
                  </tr>
                ) : (
                  currentDeptActivities.map((act: any, idx: number) => (
                    <tr key={act._id} className="hover:bg-navy-800/50 transition-colors">
                      <td className="py-3 px-4 font-mono text-ink-muted">{idx + 1}</td>
                      <td className="py-3 px-4 font-medium text-ink">{act.name}</td>
                      <td className="py-3 px-4 text-center font-mono text-cyan-600 font-semibold">
                        {act.weight}%
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-semibold text-ink">
                        <div className="flex items-center justify-center gap-2">
                          <span>{formatPercent(act.completionPercentage)}</span>
                          <div className="w-12 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-400 h-full rounded-full"
                              style={{ width: `${act.completionPercentage}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(act.status)}`}>
                          {act.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-ink-soft">
                        {act.assignedTo?.name || "Department Engineer"}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => {
                            setEditingActivity(act);
                            setCompPercentage(act.completionPercentage || 0);
                            setActivityRemarks(act.remarks || "");
                            setActualMandays(act.actualMandays || 0);
                          }}
                          className="px-3 py-1 rounded-lg bg-blue-600/20 text-cyan-700 hover:bg-blue-600/40 border border-blue-500/30 text-[11px] font-semibold"
                        >
                          Update Progress
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PROCUREMENT & LOGISTICS */}
      {activeTab === "procurement" && (
        <div className="bg-navy-900/90 p-6 rounded-[22px] border border-white/90 shadow-soft space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
            <div>
              <h3 className="text-base font-semibold text-ink flex items-center gap-2">
                <Truck className="w-5 h-5 text-cyan-600" />
                Procurement & Shipment Tracking
              </h3>
              <p className="text-xs text-ink-muted">
                Commercial order, manufacturing inspection, sea shipment, and site delivery milestones
              </p>
            </div>
            {procurement?.status && (
              <span className="px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-700 border border-cyan-500/30 text-xs font-semibold">
                {procurement.status}
              </span>
            )}
          </div>

          {procurement ? (
            <div className="space-y-6">
              {/* Commercial Details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div className="bg-navy-950/70 p-3 rounded-xl border border-slate-200/80">
                  <span className="text-ink-muted block text-[11px]">Supplier / Vendor</span>
                  <span className="font-semibold text-ink mt-1 block">{procurement.supplierName || "—"}</span>
                </div>
                <div className="bg-navy-950/70 p-3 rounded-xl border border-slate-200/80">
                  <span className="text-ink-muted block text-[11px]">Purchase Order (PO)</span>
                  <span className="font-semibold text-ink mt-1 block font-mono">{procurement.poNumber || "—"}</span>
                </div>
                <div className="bg-navy-950/70 p-3 rounded-xl border border-slate-200/80">
                  <span className="text-ink-muted block text-[11px]">Vessel Name</span>
                  <span className="font-semibold text-ink mt-1 block">{procurement.vesselName || "—"}</span>
                </div>
                <div className="bg-navy-950/70 p-3 rounded-xl border border-slate-200/80">
                  <span className="text-ink-muted block text-[11px]">Site Delivery Date</span>
                  <span className="font-semibold text-emerald-600 mt-1 block">{formatDate(procurement.siteDeliveryDate)}</span>
                </div>
              </div>

              {/* 12-Stage Visual Timeline */}
              <div>
                <h4 className="text-xs font-semibold text-ink-soft uppercase tracking-wider mb-3">
                  Logistics Lifecycle Stages
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {procurement.stages?.map((st: any) => (
                    <div
                      key={st.order}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                        st.status === "Completed"
                          ? "bg-emerald-50 border-emerald-500/30 text-emerald-700"
                          : st.status === "In Progress"
                          ? "bg-blue-50 border-blue-500/30 text-blue-700"
                          : "bg-navy-950/40 border-slate-200/80 text-ink-muted"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-ink-muted">{st.order}.</span>
                        <span className="font-medium text-ink">{st.stageName}</span>
                      </div>
                      <span className="text-[10px] font-semibold">{st.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-ink-muted text-center py-6">
              No procurement tracking record initiated for this equipment package yet.
            </p>
          )}
        </div>
      )}

      {/* TAB CONTENT: DEPARTMENT WEIGHTS CONFIGURATION */}
      {activeTab === "weights" && (
        <div className="bg-navy-900/90 p-6 rounded-[22px] border border-white/90 shadow-soft max-w-xl">
          <h3 className="text-base font-semibold text-ink mb-1 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-600" />
            Configurable Department Weight Allocation
          </h3>
          <p className="text-xs text-ink-muted mb-6">
            Configure how Civil, Mechanical, and Electrical progress combine into Overall Item Progress. Weights must strictly total 100%.
          </p>

          <form onSubmit={handleSaveWeights} className="space-y-4">
            {weightError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-500/40 text-xs text-red-700">
                {weightError}
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-amber-600 block mb-1">
                Civil Contribution Weight (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={deptWeights.civil}
                onChange={(e) => setDeptWeights({ ...deptWeights, civil: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-xs text-ink"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-cyan-600 block mb-1">
                Mechanical Contribution Weight (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={deptWeights.mechanical}
                onChange={(e) => setDeptWeights({ ...deptWeights, mechanical: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-xs text-ink"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-purple-600 block mb-1">
                Electrical Contribution Weight (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={deptWeights.electrical}
                onChange={(e) => setDeptWeights({ ...deptWeights, electrical: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-xs text-ink"
                required
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs text-ink-soft">
                Sum:{" "}
                <strong
                  className={
                    Number(deptWeights.civil) + Number(deptWeights.mechanical) + Number(deptWeights.electrical) === 100
                      ? "text-emerald-600"
                      : "text-red-600"
                  }
                >
                  {Number(deptWeights.civil) + Number(deptWeights.mechanical) + Number(deptWeights.electrical)}%
                </strong>
              </span>

              <button
                type="submit"
                disabled={isSavingWeights}
                className="flex items-center gap-2 px-4 py-2 bg-brand-blue hover:bg-brand-deep text-white rounded-xl text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                {isSavingWeights ? "Recalculating..." : "Apply & Recalculate"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB CONTENT: AUDIT LOGS */}
      {activeTab === "audit" && (
        <div className="bg-navy-900/90 p-6 rounded-[22px] border border-white/90 shadow-soft space-y-4">
          <h3 className="text-base font-semibold text-ink">Immutable Update History</h3>
          <div className="space-y-2.5">
            {auditLogs?.length === 0 ? (
              <p className="text-xs text-ink-muted text-center py-6">No historical updates recorded yet.</p>
            ) : (
              auditLogs.map((log: any) => (
                <div
                  key={log._id}
                  className="p-3 bg-navy-950/70 border border-slate-200/80 rounded-xl text-xs flex justify-between items-start"
                >
                  <div>
                    <div className="font-semibold text-ink">{log.targetIdentifier}</div>
                    <div className="text-ink-soft mt-0.5">{log.remarks}</div>
                    <div className="text-ink-muted text-[11px] mt-1">
                      By {log.userName} ({log.userRole?.replace("_", " ")}) • Changed {log.fieldChanged}: {String(log.previousValue)} →{" "}
                      <span className="text-emerald-600 font-semibold">{String(log.newValue)}</span>
                    </div>
                  </div>
                  <span className="font-mono text-ink-muted text-[10px] shrink-0">
                    {formatDate(log.timestamp)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* UPDATE ACTIVITY MODAL */}
      {editingActivity && (
        <div className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-float space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200/80">
              <div>
                <span className="text-[10px] font-semibold text-cyan-600 uppercase tracking-wider">
                  Update Activity Progress
                </span>
                <h3 className="text-base font-semibold text-ink">{editingActivity.name}</h3>
              </div>
              <button
                onClick={() => setEditingActivity(null)}
                className="text-ink-muted hover:text-ink text-lg p-1"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateActivity} className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-ink-soft">Completion Percentage</span>
                  <span className="font-mono font-semibold text-cyan-600 text-sm">
                    {compPercentage}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={compPercentage}
                  onChange={(e) => setCompPercentage(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-ink-soft block mb-1">
                  Actual Mandays Consumed
                </label>
                <input
                  type="number"
                  min="0"
                  value={actualMandays}
                  onChange={(e) => setActualMandays(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-xs text-ink"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-ink-soft block mb-1">
                  Engineer Remarks / Verification Note
                </label>
                <textarea
                  rows={3}
                  value={activityRemarks}
                  onChange={(e) => setActivityRemarks(e.target.value)}
                  placeholder="Enter inspection results, QA/QC status, or contractor notes..."
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-xs text-ink"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingActivity(null)}
                  className="px-4 py-2 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2 bg-brand-blue hover:bg-brand-deep text-white text-xs font-semibold rounded-xl shadow-soft "
                >
                  {isUpdating ? "Saving & Recalculating..." : "Save Progress"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
