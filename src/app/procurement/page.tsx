"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Truck,
  Ship,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Filter,
  Package,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function ProcurementPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchProcurement = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/procurement");
      if (res.ok) {
        const json = await res.json();
        setRecords(json.records || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcurement();
  }, []);

  const filtered = records.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.equipmentName?.toLowerCase().includes(q) ||
      r.poNumber?.toLowerCase().includes(q) ||
      r.supplierName?.toLowerCase().includes(q) ||
      r.vesselName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Truck className="w-4 h-4" />
            Supply Chain & Site Logistics
          </div>
          <h1 className="text-2xl font-black text-white">Procurement & Shipment Tracking</h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitoring equipment manufacturing, factory inspection (FAT), ocean freight, customs clearance, and site delivery.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-navy-900/90 p-4 rounded-2xl border border-slate-800 shadow-xl flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search PO, Supplier, Equipment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-navy-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <span className="text-xs text-slate-400">{filtered.length} Equipment Packages Tracked</span>
      </div>

      {/* Packages Grid */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading logistics data...</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">No procurement records found.</div>
        ) : (
          filtered.map((item) => (
            <div
              key={item._id}
              className="bg-navy-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 space-y-4 hover:border-slate-700 transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-blue-500/15 text-cyan-300 font-mono font-bold text-xs flex items-center justify-center border border-blue-500/30">
                    #{item.itemNumber}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{item.equipmentName}</h3>
                    <div className="text-xs text-slate-400 flex items-center gap-3 mt-0.5">
                      <span>Supplier: <strong className="text-white">{item.supplierName || "—"}</strong></span>
                      <span>•</span>
                      <span>PO: <strong className="text-white font-mono">{item.poNumber || "—"}</strong></span>
                      <span>•</span>
                      <span>Vessel: <strong className="text-cyan-400">{item.vesselName || "—"}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold">
                    {item.status}
                  </span>
                  <Link
                    href={`/plant/construction-items/${item.itemNumber}`}
                    className="inline-flex items-center gap-1 text-xs text-brand-glow hover:underline font-semibold"
                  >
                    View Item <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* 12 Stages Progress Bar / Timeline */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                {item.stages?.slice(0, 6).map((st: any) => (
                  <div
                    key={st.order}
                    className={`p-2.5 rounded-xl border text-[11px] ${
                      st.status === "Completed"
                        ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-300"
                        : st.status === "In Progress"
                        ? "bg-blue-950/20 border-blue-500/30 text-blue-300"
                        : "bg-navy-950/40 border-slate-800 text-slate-400"
                    }`}
                  >
                    <div className="flex items-center justify-between font-medium">
                      <span className="truncate">{st.stageName}</span>
                      {st.status === "Completed" && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">
                      {st.actualDate ? formatDate(st.actualDate) : st.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
