"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  Filter,
  Plus,
  UploadCloud,
  Download,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Eye,
  FileCheck2,
} from "lucide-react";
import { formatPercent, formatDate, getStatusColor } from "@/lib/utils";

interface DeliverablesViewProps {
  department: "Civil" | "Mechanical" | "Electrical";
}

export function DeliverablesView({ department }: DeliverablesViewProps) {
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [systemFilter, setSystemFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [ifcFilter, setIfcFilter] = useState(false);

  // New Deliverable Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDocNumber, setNewDocNumber] = useState("");
  const [newDocName, setNewDocName] = useState("");
  const [newDocSystem, setNewDocSystem] = useState("");
  const [newDocCategory, setNewDocCategory] = useState("Design Documents");
  const [newDocType, setNewDocType] = useState("Drawing");
  const [newWeight, setNewWeight] = useState(2.5);

  const fetchDeliverables = async () => {
    try {
      setLoading(true);
      const url = new URL("/api/deliverables", window.location.origin);
      url.searchParams.set("department", department);
      if (search) url.searchParams.set("search", search);
      if (systemFilter !== "All") url.searchParams.set("system", systemFilter);
      if (statusFilter !== "All") url.searchParams.set("status", statusFilter);
      if (ifcFilter) url.searchParams.set("ifc", "true");

      const res = await fetch(url.toString());
      if (res.ok) {
        const json = await res.json();
        setDeliverables(json.deliverables || []);
        setStats(json.stats || null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliverables();
  }, [department, search, systemFilter, statusFilter, ifcFilter]);

  const handleAddDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/deliverables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          department,
          documentNumber: newDocNumber,
          name: newDocName,
          system: newDocSystem,
          category: newDocCategory,
          type: newDocType,
          weightFactor: newWeight,
        }),
      });

      if (res.ok) {
        setShowAddModal(false);
        setNewDocNumber("");
        setNewDocName("");
        await fetchDeliverables();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-600 text-xs font-semibold uppercase tracking-wider mb-1">
            <FileText className="w-4 h-4" />
            Module B – Engineering Document Management
          </div>
          <h1 className="text-2xl font-semibold text-ink">{department} Master Deliverables</h1>
          <p className="text-xs text-ink-muted mt-1">
            Independent deliverable register for {department} drawings, calculations, specifications, data sheets, and DTS revisions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/import-deliverables"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-ink-soft border border-slate-200 text-xs font-semibold"
          >
            <UploadCloud className="w-4 h-4 text-cyan-600" />
            Import Excel
          </Link>
          <a
            href={`/api/deliverables/template?department=${department}`}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-ink-soft border border-slate-200 text-xs font-semibold"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            Download Excel Template
          </a>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-blue hover:bg-brand-deep text-white text-xs font-semibold shadow-soft "
          >
            <Plus className="w-4 h-4" />
            New Document
          </button>
        </div>
      </div>

      {/* KPI Metric Strip */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-navy-900/90 p-3.5 rounded-[22px] border border-white/90 shadow-soft">
            <span className="text-[10px] text-ink-muted uppercase font-semibold tracking-wider">Total Documents</span>
            <div className="text-2xl tabular-nums font-medium text-ink mt-1">{stats.total}</div>
          </div>
          <div className="bg-navy-900/90 p-3.5 rounded-[22px] border border-white/90 shadow-soft">
            <span className="text-[10px] text-ink-muted uppercase font-semibold tracking-wider">Approved</span>
            <div className="text-2xl tabular-nums font-medium text-emerald-600 mt-1">{stats.approved}</div>
          </div>
          <div className="bg-navy-900/90 p-3.5 rounded-[22px] border border-white/90 shadow-soft">
            <span className="text-[10px] text-ink-muted uppercase font-semibold tracking-wider">Under Review</span>
            <div className="text-2xl tabular-nums font-medium text-cyan-600 mt-1">{stats.underReview}</div>
          </div>
          <div className="bg-navy-900/90 p-3.5 rounded-[22px] border border-white/90 shadow-soft">
            <span className="text-[10px] text-ink-muted uppercase font-semibold tracking-wider">Revision Req.</span>
            <div className="text-2xl tabular-nums font-medium text-red-600 mt-1">{stats.revisionReq}</div>
          </div>
          <div className="bg-navy-900/90 p-3.5 rounded-[22px] border border-white/90 shadow-soft">
            <span className="text-[10px] text-ink-muted uppercase font-semibold tracking-wider">Pending</span>
            <div className="text-2xl tabular-nums font-medium text-ink-muted mt-1">{stats.pending}</div>
          </div>
          <div className="bg-navy-900/90 p-3.5 rounded-[22px] border border-white/90 shadow-soft">
            <span className="text-[10px] text-ink-muted uppercase font-semibold tracking-wider">Avg Progress</span>
            <div className="text-2xl tabular-nums font-medium text-ink mt-1">{formatPercent(stats.avgProgress)}</div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-navy-900/90 p-4 rounded-[22px] border border-white/90 shadow-soft flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Doc #, Name, System..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-navy-950 border border-slate-200 rounded-xl text-xs text-ink placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto text-xs">
          {/* System Filter */}
          {stats?.systems && (
            <select
              value={systemFilter}
              onChange={(e) => setSystemFilter(e.target.value)}
              className="bg-navy-950 border border-slate-200 text-ink-soft rounded-xl px-3 py-2 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">All Systems</option>
              {stats.systems.map((s: string) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-navy-950 border border-slate-200 text-ink-soft rounded-xl px-3 py-2 focus:outline-none focus:border-cyan-500"
          >
            <option value="All">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Client Review">Under Client Review</option>
            <option value="Revision Required">Revision Required</option>
            <option value="In Preparation">In Preparation</option>
            <option value="Not Started">Not Started</option>
          </select>

          {/* IFC Toggle */}
          <label className="flex items-center gap-2 cursor-pointer text-ink-soft select-none">
            <input
              type="checkbox"
              checked={ifcFilter}
              onChange={(e) => setIfcFilter(e.target.checked)}
              className="rounded bg-navy-950 border-slate-200 text-cyan-600"
            />
            <span>IFC Only</span>
          </label>
        </div>
      </div>

      {/* Deliverables Table */}
      <div className="bg-navy-900/90 rounded-[22px] border border-white/90 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-ink-muted font-semibold uppercase tracking-wider text-[10px] bg-navy-950/60">
                <th className="py-3 px-4">Doc Number</th>
                <th className="py-3 px-4">Title / Description</th>
                <th className="py-3 px-4">System</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-center">Rev</th>
                <th className="py-3 px-4 text-right">Progress</th>
                <th className="py-3 px-4 text-center">Approval Status</th>
                <th className="py-3 px-4 text-center">IFC</th>
                <th className="py-3 px-4">Responsible Person</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-ink-muted">
                    Loading {department} deliverables...
                  </td>
                </tr>
              ) : deliverables.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-ink-muted">
                    No deliverables found. Import from Excel or add a new deliverable above.
                  </td>
                </tr>
              ) : (
                deliverables.map((doc) => (
                  <tr key={doc._id} className="hover:bg-navy-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-ink">
                      {doc.documentNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-ink">{doc.name}</div>
                      <div className="text-[11px] text-ink-muted">{doc.type || "Drawing"}</div>
                    </td>
                    <td className="py-3.5 px-4 text-ink-soft">{doc.system || "—"}</td>
                    <td className="py-3.5 px-4 text-ink-muted">{doc.category || "General"}</td>
                    <td className="py-3.5 px-4 text-center font-mono font-semibold text-cyan-600">
                      {doc.currentRevision || "Rev 0"}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-ink">
                      <div className="flex items-center justify-end gap-2">
                        <span>{formatPercent(doc.progressPercentage)}</span>
                        <div className="w-12 bg-slate-200 h-1 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-400 h-full rounded-full"
                            style={{ width: `${doc.progressPercentage}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(doc.status)}`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {doc.issuedForConstruction ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 font-semibold text-[10px] border border-emerald-500/30">
                          IFC
                        </span>
                      ) : (
                        <span className="text-ink-muted text-[10px]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-ink-soft">
                      {doc.responsiblePerson?.name || "Unassigned"}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <Link
                        href={`/deliverables/${doc._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-brand-glow hover:text-ink border border-slate-200 text-[11px] font-medium transition-colors"
                      >
                        Revisions <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Deliverable Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-float space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200/80">
              <h3 className="text-base font-semibold text-ink">Create New {department} Deliverable</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-ink-muted hover:text-ink text-lg p-1"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddDeliverable} className="space-y-3.5 text-xs">
              <div>
                <label className="text-ink-soft font-medium block mb-1">Document Number *</label>
                <input
                  type="text"
                  placeholder={`e.g. LAK-${department.slice(0, 3).toUpperCase()}-DWG-001`}
                  value={newDocNumber}
                  onChange={(e) => setNewDocNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-ink-soft font-medium block mb-1">Name / Description *</label>
                <input
                  type="text"
                  placeholder="Document Title or Deliverable Description"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-ink-soft font-medium block mb-1">System</label>
                  <input
                    type="text"
                    placeholder="e.g. Fuel Oil System"
                    value={newDocSystem}
                    onChange={(e) => setNewDocSystem(e.target.value)}
                    className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink"
                  />
                </div>
                <div>
                  <label className="text-ink-soft font-medium block mb-1">Category</label>
                  <select
                    value={newDocCategory}
                    onChange={(e) => setNewDocCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink"
                  >
                    <option value="Technical Specifications">Technical Specifications</option>
                    <option value="Design Basis Reports">Design Basis Reports</option>
                    <option value="Design Documents">Design Documents</option>
                    <option value="Design Calculations">Design Calculations</option>
                    <option value="Data Sheets">Data Sheets</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-ink-muted hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-blue hover:bg-brand-deep text-white font-semibold rounded-xl"
                >
                  Create Deliverable
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
