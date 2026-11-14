"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  FileCheck2,
  Download,
  Printer,
  Calendar,
  Layers,
  HardHat,
  FileText,
  Truck,
  CheckCircle2,
} from "lucide-react";
import * as XLSX from "xlsx";

export default function ReportsPage() {
  const [reportType, setReportType] = useState<
    "overall" | "civil" | "mechanical" | "electrical" | "deliverables" | "procurement"
  >("overall");
  const [isExporting, setIsExporting] = useState(false);

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      if (reportType === "deliverables") {
        const res = await fetch("/api/deliverables");
        const json = await res.json();
        const docs = json.deliverables || [];

        const exportRows = docs.map((d: any, idx: number) => ({
          "No.": idx + 1,
          Department: d.department,
          "Doc Number": d.documentNumber,
          "Document Title": d.name,
          System: d.system,
          Category: d.category,
          Revision: d.currentRevision,
          "Progress %": d.progressPercentage,
          Status: d.status,
          IFC: d.issuedForConstruction ? "Yes" : "No",
          "Responsible Engineer": d.responsiblePerson?.name || "Unassigned",
        }));

        const ws = XLSX.utils.json_to_sheet(exportRows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Master_Deliverables");
        XLSX.writeFile(wb, `Lakdhanavi_Deliverables_Report_${Date.now()}.xlsx`);
      } else {
        // Construction items export
        const res = await fetch("/api/construction/items");
        const json = await res.json();
        const items = json.items || [];

        const exportRows = items.map((it: any) => ({
          "Item #": it.itemNumberFormatted,
          "Equipment Name": it.name,
          Category: it.category,
          Quantity: it.quantity,
          "Size / Capacity": it.capacity,
          "Civil Progress (%)": it.civilProgress,
          "Mechanical Progress (%)": it.mechanicalProgress,
          "Electrical Progress (%)": it.electricalProgress,
          "Overall Progress (%)": it.overallProgress,
          Status: it.status,
          Description: it.description,
        }));

        const ws = XLSX.utils.json_to_sheet(exportRows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Construction_71_Items");
        XLSX.writeFile(wb, `Lakdhanavi_Construction_Progress_Report_${Date.now()}.xlsx`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
            <FileCheck2 className="w-4 h-4" />
            Executive Governance & Audit
          </div>
          <h1 className="text-2xl font-black text-white">Project Reports & Export Center</h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate formal EPC progress summaries, Excel registers, and printable audit reports for client and lenders.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportExcel}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/30 transition-all"
          >
            <Download className="w-4 h-4" />
            {isExporting ? "Exporting..." : "Export Excel (.xlsx)"}
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 border border-slate-700 text-xs font-semibold"
          >
            <Printer className="w-4 h-4 text-cyan-400" />
            Print / PDF Export
          </button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { id: "overall", label: "Overall Progress Report", icon: HardHat },
          { id: "civil", label: "Civil Progress Report", icon: Layers },
          { id: "mechanical", label: "Mechanical Progress Report", icon: HardHat },
          { id: "electrical", label: "Electrical Progress Report", icon: Layers },
          { id: "deliverables", label: "Master Deliverables Report", icon: FileText },
          { id: "procurement", label: "Procurement & Shipping Report", icon: Truck },
        ].map((rep) => {
          const Icon = rep.icon;
          const isActive = reportType === rep.id;
          return (
            <button
              key={rep.id}
              onClick={() => setReportType(rep.id as any)}
              className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                isActive
                  ? "bg-navy-800 border-cyan-400/80 shadow-lg shadow-cyan-950/50"
                  : "bg-navy-900/90 border-slate-800 hover:border-slate-700 text-slate-400"
              }`}
            >
              <Icon className={`w-5 h-5 mb-2 ${isActive ? "text-cyan-400" : "text-slate-500"}`} />
              <span className={`text-xs font-bold leading-snug ${isActive ? "text-white" : "text-slate-300"}`}>
                {rep.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Printable Report Document Card (Official Presentation Styling) */}
      <div className="bg-white text-slate-900 p-8 sm:p-12 rounded-3xl shadow-2xl space-y-8 border border-slate-200 print:p-0 print:border-none print:shadow-none">
        {/* Report Official Letterhead */}
        <div className="flex items-center justify-between pb-6 border-b-2 border-slate-800">
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-14 bg-white rounded-lg p-1">
              <Image
                src="/images/company-logo.png"
                alt="Lakdhanavi Logo"
                width={50}
                height={50}
                className="object-contain"
              />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                Lakdhanavi Limited
              </h2>
              <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider">
                Power Plant Construction & Engineering Project Management
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-500 block">Reporting Date:</span>
            <span className="text-sm font-bold text-slate-900 font-mono">{today}</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Project Ref: LAK-350MW-CCPP</span>
          </div>
        </div>

        {/* Report Title & Metadata */}
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Official Progress Status Report
          </span>
          <h3 className="text-2xl font-extrabold text-slate-900">
            {reportType === "overall"
              ? "Comprehensive Construction & Deliverables Monthly Progress Status"
              : reportType === "deliverables"
              ? "Engineering Master Deliverables & DTS Revision Status"
              : `${reportType.toUpperCase()} Department Scope Progress Summary`}
          </h3>
          <p className="text-xs text-slate-600">
            Prepared for EPC Steering Committee, Plant Management, and Project Stakeholders.
          </p>
        </div>

        {/* Key Highlights Table */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 font-semibold block">Total Plant Items</span>
            <span className="text-2xl font-black text-slate-900 font-mono mt-1 block">71 Packages</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 font-semibold block">Civil Progress Weight</span>
            <span className="text-2xl font-black text-amber-600 font-mono mt-1 block">35% Allocation</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 font-semibold block">Mechanical Weight</span>
            <span className="text-2xl font-black text-blue-600 font-mono mt-1 block">40% Allocation</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 font-semibold block">Electrical Weight</span>
            <span className="text-2xl font-black text-purple-600 font-mono mt-1 block">25% Allocation</span>
          </div>
        </div>

        {/* Executive Sign-off Block */}
        <div className="pt-12 border-t border-slate-200 grid grid-cols-3 gap-8 text-center text-xs">
          <div>
            <div className="border-b border-slate-400 pb-8 mb-2"></div>
            <strong className="text-slate-900 block font-bold">Eng. Jayasuriya Shehan</strong>
            <span className="text-slate-500 text-[11px]">Project Director & Manager</span>
          </div>
          <div>
            <div className="border-b border-slate-400 pb-8 mb-2"></div>
            <strong className="text-slate-900 block font-bold">Eng. Nimal Fernando</strong>
            <span className="text-slate-500 text-[11px]">Chief Plant Manager</span>
          </div>
          <div>
            <div className="border-b border-slate-400 pb-8 mb-2"></div>
            <strong className="text-slate-900 block font-bold">Eng. Samantha Perera</strong>
            <span className="text-slate-500 text-[11px]">Lead Department Representative</span>
          </div>
        </div>
      </div>
    </div>
  );
}
