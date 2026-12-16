"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Shield,
  CheckCircle2,
  Lock,
  Mail,
  Briefcase,
  Layers,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function UserManagementPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // New user form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("responsible_person");
  const [department, setDepartment] = useState("Civil");
  const [designation, setDesignation] = useState("Site Engineer");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/users");
      if (res.ok) {
        const json = await res.json();
        setUsers(json.users || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          department,
          designation,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setShowAddModal(false);
        setName("");
        setEmail("");
        setPassword("");
        await fetchUsers();
      } else {
        setError(json.error || "Failed to create user");
      }
    } catch (err: any) {
      setError(err.message || "Failed to create user");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-600 text-xs font-semibold uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" />
            Security & Access Control
          </div>
          <h1 className="text-2xl font-semibold text-ink">Project User Management</h1>
          <p className="text-xs text-ink-muted mt-1">
            Administrator-controlled user registration with 6 granular role-based access tiers.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-deep text-white text-xs font-semibold shadow-soft transition-all"
        >
          <UserPlus className="w-4 h-4" />
          Add Authorized User
        </button>
      </div>

      {/* Role Guide Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
        {[
          { role: "Super Admin", desc: "Full system config & Excel imports", color: "text-red-600" },
          { role: "Project Manager", desc: "View all progress & reports", color: "text-blue-600" },
          { role: "Plant Manager", desc: "3D plant & milestone delays", color: "text-amber-600" },
          { role: "Department Head", desc: "Assign work & deliverables", color: "text-cyan-600" },
          { role: "Responsible Person", desc: "Update progress & evidence", color: "text-emerald-600" },
          { role: "Viewer", desc: "Read-only access", color: "text-ink-muted" },
        ].map((r) => (
          <div key={r.role} className="bg-navy-900/90 p-3 rounded-xl border border-white/90">
            <strong className={`block font-semibold ${r.color}`}>{r.role}</strong>
            <span className="text-[11px] text-ink-muted mt-0.5 block">{r.desc}</span>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="bg-navy-900/90 rounded-[22px] border border-white/90 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-ink-muted font-semibold uppercase tracking-wider text-[10px] bg-navy-950/60">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-muted">
                    Loading project users...
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-navy-800/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-ink text-sm">{u.name}</div>
                      <div className="text-[11px] text-ink-muted font-mono">{u.email}</div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-cyan-600 capitalize">
                      {u.role?.replace("_", " ")}
                    </td>
                    <td className="py-3.5 px-4 text-ink-soft">{u.department}</td>
                    <td className="py-3.5 px-4 text-ink-muted">{u.designation || "Engineer"}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-700 border border-emerald-500/30">
                        Active
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-ink-muted font-mono text-[11px]">
                      {formatDate(u.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-float space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200/80">
              <h3 className="text-base font-semibold text-ink">Register Authorized User</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-ink-muted hover:text-ink text-lg p-1"
              >
                ×
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-500/40 rounded-xl text-red-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-3.5 text-xs">
              <div>
                <label className="text-ink-soft font-medium block mb-1">Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Eng. Kamal Jayawardena"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink"
                  required
                />
              </div>

              <div>
                <label className="text-ink-soft font-medium block mb-1">Email Address *</label>
                <input
                  type="email"
                  placeholder="engineer@lakdhanavi.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-ink-soft font-medium block mb-1">Temporary Password *</label>
                <input
                  type="password"
                  placeholder="Secure password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-ink-soft font-medium block mb-1">Role *</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink"
                  >
                    <option value="super_admin">Super Admin</option>
                    <option value="project_manager">Project Manager</option>
                    <option value="plant_manager">Plant Manager</option>
                    <option value="department_head">Department Head</option>
                    <option value="responsible_person">Responsible Person</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </div>

                <div>
                  <label className="text-ink-soft font-medium block mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink"
                  >
                    <option value="Civil">Civil</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Management">Management</option>
                    <option value="All">All Departments</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-ink-soft font-medium block mb-1">Job Designation</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Piping Specialist"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full px-3 py-2 bg-navy-950 border border-slate-200 rounded-xl text-ink"
                />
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
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-brand-blue hover:bg-brand-deep text-white font-semibold rounded-xl"
                >
                  {isSubmitting ? "Creating..." : "Save User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
