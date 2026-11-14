"use client";

import React, { useState } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Download,
  ArrowRight,
  RefreshCw,
  Layers,
} from "lucide-react";
import Link from "next/link";

export default function ImportDeliverablesPage() {
  const [department, setDepartment] = useState<"Civil" | "Mechanical" | "Electrical">("Civil");
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setPreviewData(null);
      setResult(null);
      setError(null);
    }
  };

  const handlePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select an Excel (.xlsx, .xls) file to preview");
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("department", department);
      formData.append("action", "preview");

      const res = await fetch("/api/deliverables/import", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setPreviewData(json);
      } else {
        setError(json.error || "Failed to parse spreadsheet");
      }
    } catch (err: any) {
      setError(err.message || "Network error while parsing spreadsheet");
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!previewData?.allRows) return;

    setIsConfirming(true);
    setError(null);
    try {
      const res = await fetch("/api/deliverables/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "confirm",
          department,
          rows: previewData.allRows,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setResult(json);
        setPreviewData(null);
        setFile(null);
      } else {
        setError(json.error || "Failed to save deliverables into MongoDB");
      }
    } catch (err: any) {
      setError(err.message || "Failed to commit import");
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
            <UploadCloud className="w-4 h-4" />
            Module B – Master Deliverable Ingestion
          </div>
          <h1 className="text-2xl font-black text-white">Excel Deliverable Import Center</h1>
          <p className="text-xs text-slate-400 mt-1">
            Upload Civil, Mechanical, or Electrical engineering master lists. Preview spreadsheet data, validate document numbers, and import directly to MongoDB.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={`/api/deliverables/template?department=${department}`}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 border border-slate-700 text-xs font-semibold"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            Download {department} Template (.xlsx)
          </a>
        </div>
      </div>

      {/* Step 1: Upload and Configure */}
      <div className="bg-navy-900/90 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-6">
        <form onSubmit={handlePreview} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Department Selection */}
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2">
                1. Select Target Department
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {(["Civil", "Mechanical", "Electrical"] as const).map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => {
                      setDepartment(dept);
                      setPreviewData(null);
                      setResult(null);
                    }}
                    className={`py-2.5 rounded-xl font-bold border transition-all ${
                      department === dept
                        ? "bg-brand-blue text-white border-blue-400 shadow-md shadow-blue-900/30"
                        : "bg-navy-950 text-slate-400 border-slate-800 hover:text-white"
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>

            {/* File Dropzone */}
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2">
                2. Choose Excel Spreadsheet (.xlsx, .xls)
              </label>
              <div className="relative border-2 border-dashed border-slate-700 hover:border-cyan-400/60 rounded-2xl p-4 bg-navy-950/60 flex items-center gap-4 transition-colors">
                <FileSpreadsheet className="w-8 h-8 text-emerald-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <input
                    type="file"
                    accept=".xlsx, .xls"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <p className="text-xs font-medium text-white truncate">
                    {file ? file.name : "Click or drag your department master Excel file here"}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {file ? `${(file.size / 1024).toFixed(1)} KB` : "Supports XLSX format with standard engineering columns"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-950/40 border border-red-500/40 rounded-xl text-red-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isUploading || !file}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${
                file
                  ? "bg-brand-blue hover:bg-blue-600 text-white shadow-lg shadow-blue-900/40"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed"
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              {isUploading ? "Reading Spreadsheet..." : "Validate & Preview Spreadsheet"}
            </button>
          </div>
        </form>
      </div>

      {/* Success Result Banner */}
      {result && (
        <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl p-6 shadow-xl animate-in fade-in">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Import Successfully Completed!</h3>
          </div>
          <p className="text-xs text-slate-300 mb-4">{result.message}</p>
          <div className="flex gap-4 text-xs font-mono">
            <div className="bg-navy-900 px-3 py-2 rounded-lg border border-slate-800">
              New Documents Created: <strong className="text-emerald-400">{result.createdCount}</strong>
            </div>
            <div className="bg-navy-900 px-3 py-2 rounded-lg border border-slate-800">
              Existing Documents Updated: <strong className="text-cyan-400">{result.updatedCount}</strong>
            </div>
          </div>
          <div className="mt-4">
            <Link
              href={`/deliverables/${department.toLowerCase()}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl"
            >
              View {department} Deliverables Dashboard <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Step 2: Spreadsheet Preview & Validation */}
      {previewData && (
        <div className="bg-navy-900/90 rounded-3xl border border-slate-800 shadow-2xl p-6 space-y-5 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                Spreadsheet Validation Preview: {department}
              </h3>
              <p className="text-xs text-slate-400">
                Found {previewData.totalRows} rows in spreadsheet. Showing top 50 for confirmation.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="text-emerald-400 font-bold">
                ✓ {previewData.validCount} Valid Rows
              </span>
              {previewData.existingCount > 0 && (
                <span className="text-cyan-400 font-bold">
                  ℹ {previewData.existingCount} Updates to Existing Docs
                </span>
              )}
              {previewData.invalidCount > 0 && (
                <span className="text-red-400 font-bold">
                  ⚠ {previewData.invalidCount} Validation Issues
                </span>
              )}

              <button
                onClick={handleConfirmImport}
                disabled={isConfirming || previewData.validCount === 0}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/40"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isConfirming ? "Importing into MongoDB..." : "Confirm & Save to MongoDB"}
              </button>
            </div>
          </div>

          {/* Preview Table */}
          <div className="overflow-x-auto max-h-96 custom-scrollbar rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-navy-950 z-10">
                <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Document Number</th>
                  <th className="py-2.5 px-3">Name / Title</th>
                  <th className="py-2.5 px-3">System</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Responsible</th>
                  <th className="py-2.5 px-3 text-center">Validation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {previewData.previewRows?.map((row: any, i: number) => (
                  <tr key={i} className="hover:bg-navy-800/50">
                    <td className="py-2.5 px-3 font-mono text-slate-400">{row.rowIndex}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-white">
                      {row.documentNumber || <span className="text-red-400">MISSING</span>}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-200 max-w-xs truncate">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">{row.system || "—"}</td>
                    <td className="py-2.5 px-3 text-slate-400">{row.category || "General"}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.status}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.responsiblePersonName || "—"}</td>
                    <td className="py-2.5 px-3 text-center">
                      {row.isValid ? (
                        <span className="text-emerald-400 font-semibold text-[11px]">Valid</span>
                      ) : (
                        <span className="text-red-400 font-semibold text-[11px] title={row.issues.join(', ')}">
                          Error
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
