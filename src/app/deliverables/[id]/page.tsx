"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  FileCheck2,
  Clock,
  AlertTriangle,
  Plus,
  Save,
  CheckCircle2,
  History,
  Check,
  Send,
} from "lucide-react";
import { formatPercent, formatDate, getStatusColor } from "@/lib/utils";

export default function DeliverableDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [deliverable, setDeliverable] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // New Revision Form State
  const [showRevModal, setShowRevModal] = useState(false);
  const [revNumber, setRevNumber] = useState("");
  const [dtsNumber, setDtsNumber] = useState("");
  const [feedbackNumber, setFeedbackNumber] = useState("");
  const [approvalStatus, setApprovalStatus] = useState("Under Review");
  const [comments, setComments] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDeliverable = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/deliverables/${id}`);
      if (res.ok) {
        const json = await res.json();
        setDeliverable(json.deliverable);
        if (json.deliverable?.revisions) {
          const nextIndex = json.deliverable.revisions.length;
          setRevNumber(`Rev ${nextIndex}`);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchDeliverable();
  }, [id]);

  const handleAddRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/deliverables/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newRevision: {
            revNumber,
            dtsNumber,
            feedbackNumber,
            approvalStatus,
            comments,
          },
          remarks: `Submitted ${revNumber} (Status: ${approvalStatus})`,
        }),
      });

      if (res.ok) {
        setShowRevModal(false);
        setDtsNumber("");
        setFeedbackNumber("");
        setComments("");
        await fetchDeliverable();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && !deliverable) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-ink-muted">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-cyan-400 rounded-full animate-spin mb-3" />
        <span>Loading Deliverable & Revision Tree...</span>
      </div>
    );
  }

  if (!deliverable) {
    return (
      <div className="p-8 text-center bg-navy-900 border border-slate-200/80 rounded-2xl max-w-lg mx-auto my-12">
        <p className="text-ink font-semibold mb-2">Deliverable Not Found</p>
        <Link href="/deliverables/civil" className="text-xs text-brand-glow hover:underline">
          ← Return to Deliverables
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Back button */}
      <div>
        <Link
          href={`/deliverables/${deliverable.department.toLowerCase()}`}
          className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to {deliverable.department} Deliverables
        </Link>
      </div>

      {/* Main Header Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-900 to-navy-950 p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-float">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md bg-blue-500/20 text-cyan-700 font-mono font-semibold text-xs border border-blue-500/30">
                {deliverable.documentNumber}
              </span>
              <span className="text-xs text-ink-muted uppercase tracking-wider font-semibold">
                {deliverable.department} • {deliverable.category}
              </span>
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${getStatusColor(deliverable.status)}`}>
                {deliverable.status}
              </span>
              {deliverable.issuedForConstruction && (
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 font-semibold text-[10px] border border-emerald-500/30">
                  IFC
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-semibold text-ink tracking-tight">
              {deliverable.name}
            </h1>
            <p className="text-xs text-ink-muted mt-1">
              System: <strong className="text-ink-soft">{deliverable.system || "General"}</strong> • Subsystem: <strong className="text-ink-soft">{deliverable.subSystem || "—"}</strong> • Type: <strong className="text-ink-soft">{deliverable.type || "Drawing"}</strong>
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-ink-muted">
              <div>Assigned: <strong className="text-ink">{deliverable.responsiblePerson?.name || "Unassigned"}</strong></div>
              <div>•</div>
              <div>Weight Factor: <strong className="text-ink">{deliverable.weightFactor || 1}</strong></div>
              <div>•</div>
              <div>Current Active Revision: <strong className="text-cyan-600">{deliverable.currentRevision || "Rev 0"}</strong></div>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-navy-950/80 p-5 rounded-2xl border border-slate-200/80 shrink-0">
            <div className="text-right">
              <div className="text-[11px] text-ink-muted uppercase tracking-wider font-semibold">
                Document Progress
              </div>
              <div className="text-3xl font-medium text-ink tabular-nums mt-0.5">
                {formatPercent(deliverable.progressPercentage)}
              </div>
              <div className="text-[10px] text-ink-muted mt-1">
                {deliverable.revisions?.length || 0} Revisions Logged
              </div>
            </div>
            <button
              onClick={() => setShowRevModal(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-deep text-white text-xs font-semibold shadow-soft "
            >
              <Plus className="w-4 h-4" />
              Add Revision
            </button>
          </div>
        </div>
      </div>

      {/* Revision Tree / History Table */}
      <div className="bg-navy-900/90 rounded-[22px] border border-white/90 shadow-soft overflow-hidden p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
          <div>
            <h3 className="text-base font-semibold text-ink flex items-center gap-2">
              <History className="w-5 h-5 text-cyan-600" />
              Document Revision History (Rev 0, Rev 1, Rev 2, Rev 3...)
            </h3>
            <p className="text-xs text-ink-muted">
              Full audit trail of DTS submissions, client feedback numbers, and approval transitions
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {deliverable.revisions?.length === 0 ? (
            <p className="text-xs text-ink-muted py-6 text-center">No revision cycles recorded.</p>
          ) : (
            deliverable.revisions?.map((rev: any, idx: number) => (
              <div
                key={rev._id || idx}
                className="bg-navy-950/70 p-4 rounded-xl border border-slate-200/80 hover:border-slate-200 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded bg-blue-500/20 text-cyan-700 font-mono font-semibold text-xs border border-blue-500/30">
                      {rev.revNumber}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(rev.approvalStatus)}`}>
                      {rev.approvalStatus}
                    </span>
                    <span className="text-ink-muted font-mono text-[11px]">
                      Submitted: {formatDate(rev.submissionDate)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-ink-soft pt-1">
                    <div>
                      <span className="text-ink-muted">DTS Number:</span>{" "}
                      <strong className="text-ink font-mono">{rev.dtsNumber || "Pending DTS"}</strong>
                    </div>
                    <div>•</div>
                    <div>
                      <span className="text-ink-muted">Feedback Number:</span>{" "}
                      <strong className="text-ink font-mono">{rev.feedbackNumber || "Awaiting Feedback"}</strong>
                    </div>
                    <div>•</div>
                    <div>
                      <span className="text-ink-muted">Submitted by:</span>{" "}
                      <strong className="text-ink">{rev.updatedBy || "Engineer"}</strong>
                    </div>
                  </div>

                  {rev.comments && (
                    <div className="text-ink-soft text-xs italic bg-navy-900/60 p-2 rounded-lg border border-slate-200/60 mt-2">
                      &quot;{rev.comments}&quot;
                    </div>
                  )}
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  {rev.approvalStatus === "IFC" || rev.approvalStatus === "Approved" ? (
                    <span className="text-emerald-600 font-semibold flex items-center gap-1 text-xs">
                      <CheckCircle2 className="w-4 h-4" /> Ready for Construction
                    </span>
                  ) : (
                    <span className="text-ink-muted text-xs">Under Evaluation</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Revision Modal */}
      {showRevModal && (
        <div className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-float space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200/80">
              <h3 className="text-base font-semibold text-ink">Record Document Revision</h3>
              <button
                onClick={() => setShowRevModal(false)}
                className="text-ink-muted hover:text-ink text-lg p-1"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddRevision} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-ink-soft font-medium block mb-1">Revision Sequence</label>
                  <input
                    type="text"
                    value={revNumber}
                    onChange={(e) => setRevNumber(e.target.value)}
                    placeholder="e.g. Rev 1, Rev 2"
                    className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-ink-soft font-medium block mb-1">Approval Status</label>
                  <select
                    value={approvalStatus}
                    onChange={(e) => setApprovalStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink"
                  >
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Comments Received">Comments Received</option>
                    <option value="Rejected">Rejected</option>
                    <option value="IFC">Issued for Construction (IFC)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-ink-soft font-medium block mb-1">DTS Number</label>
                  <input
                    type="text"
                    placeholder="e.g. DTS-CIV-042"
                    value={dtsNumber}
                    onChange={(e) => setDtsNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink font-mono"
                  />
                </div>
                <div>
                  <label className="text-ink-soft font-medium block mb-1">Feedback Number</label>
                  <input
                    type="text"
                    placeholder="e.g. FB-LAK-056"
                    value={feedbackNumber}
                    onChange={(e) => setFeedbackNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-ink-soft font-medium block mb-1">
                  Transmittal Comments / Client Feedback Summary
                </label>
                <textarea
                  rows={3}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Enter comments, resolution notes, or approval conditions..."
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowRevModal(false)}
                  className="px-4 py-2 text-ink-muted hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-brand-blue hover:bg-brand-deep text-white font-semibold rounded-xl"
                >
                  {isSubmitting ? "Saving..." : "Log Revision"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
