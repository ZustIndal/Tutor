"use client";

import React, { useMemo, useState } from "react";
import { Download, Search, Users } from "lucide-react";
import { RegisteredAccount, UserRole } from "@/types";
import { ROLE_PORTAL_META } from "@/lib/navigation";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn, exportToCsv } from "@/lib/utils";

interface AdminUserDirectoryProps {
  accounts: RegisteredAccount[];
}

const ROLE_TABS: Array<"all" | UserRole> = [
  "all",
  "tutor",
  "student",
  "parent",
  "admin",
];

const STATUS_LABEL: Record<RegisteredAccount["status"], string> = {
  active: "Active",
  pending_approval: "Pending Approval",
  rejected: "Declined",
};

function renderAccountDetails(acc: RegisteredAccount) {
  if (acc.role === "tutor") {
    return acc.subjects?.join(", ") || "General Educator";
  }
  if (acc.role === "student") {
    return (
      <div className="space-y-0.5">
        <p>
          {acc.grade ?? "Enrolled"}
          {acc.parentEmail ? ` · Guardian: ${acc.parentEmail}` : ""}
        </p>
        <p className="text-[11px]">
          {acc.assignedTutorName ? (
            <span className="font-semibold text-[#4338CA]">
              Tutor: {acc.assignedTutorName}
              {acc.assignedSubject ? ` (${acc.assignedSubject})` : ""}
            </span>
          ) : (
            <span className="font-semibold text-amber-700">
              Unassigned (ID Created)
            </span>
          )}
        </p>
      </div>
    );
  }
  if (acc.role === "parent") {
    return `Child: ${acc.linkedStudentName ?? "Linked"}${
      acc.grade ? ` (${acc.grade})` : ""
    }`;
  }
  return acc.bio ?? "Operations Governance";
}

export function AdminUserDirectory({ accounts }: AdminUserDirectoryProps) {
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [query, setQuery] = useState("");

  const roleCounts = useMemo(
    () => ({
      all: accounts.length,
      tutor: accounts.filter((a) => a.role === "tutor").length,
      student: accounts.filter((a) => a.role === "student").length,
      parent: accounts.filter((a) => a.role === "parent").length,
      admin: accounts.filter((a) => a.role === "admin").length,
    }),
    [accounts]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (roleFilter !== "all" && acc.role !== roleFilter) return false;
      if (!q) return true;
      return (
        acc.name.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        acc.id.toLowerCase().includes(q) ||
        (acc.subjects?.join(" ").toLowerCase().includes(q) ?? false) ||
        (acc.grade?.toLowerCase().includes(q) ?? false) ||
        (acc.assignedTutorName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [accounts, roleFilter, query]);

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    exportToCsv(
      "mentorarc-user-directory.csv",
      ["ID", "Name", "Email", "Role", "Status", "Timezone", "Grade/Subjects", "Assigned Tutor / Linked Child", "Joined"],
      filtered.map((acc) => [
        acc.id,
        acc.name,
        acc.email,
        acc.role,
        STATUS_LABEL[acc.status],
        acc.timezone,
        acc.role === "tutor"
          ? acc.subjects?.join(" | ") ?? ""
          : acc.grade ?? "",
        acc.role === "student"
          ? acc.assignedTutorName ?? "Unassigned"
          : acc.role === "parent"
            ? acc.linkedStudentName ?? ""
            : "",
        acc.createdAt,
      ])
    );
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="space-y-3 border-b border-slate-100 pb-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-extrabold text-[#141226]">
              Platform User Directory ({filtered.length})
            </h2>
            <p className="text-xs text-slate-500">
              Search and export accounts across tutors, students, parents, and
              admins.
            </p>
          </div>
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
              Export CSV
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {ROLE_TABS.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-bold capitalize transition-colors",
                  roleFilter === role
                    ? "bg-[#141226] text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                )}
              >
                {role === "all" ? "All" : `${role}s`}{" "}
                <span className="tabular-nums opacity-75">
                  ({roleCounts[role]})
                </span>
              </button>
            ))}
          </div>

          <div className="relative min-w-0 lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, tutor..."
              className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
          <Users className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-xs font-bold text-slate-700">
            No user accounts match your search.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-xl border border-slate-200/80 md:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Details / Linkage</th>
                  <th className="px-4 py-3">Timezone</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 font-bold text-slate-700">
                          {acc.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-slate-900">
                            {acc.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {acc.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2 py-0.5 text-[11px] font-bold capitalize",
                          ROLE_PORTAL_META[acc.role].badgeClass
                        )}
                      >
                        {acc.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {renderAccountDetails(acc)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700 tabular-nums">
                      {acc.timezone}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={STATUS_LABEL[acc.status]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((acc) => (
              <div
                key={acc.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {acc.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {acc.email}
                    </p>
                  </div>
                  <StatusBadge label={STATUS_LABEL[acc.status]} />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[11px] font-bold capitalize",
                      ROLE_PORTAL_META[acc.role].badgeClass
                    )}
                  >
                    {acc.role}
                  </span>
                  <span className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 font-semibold">
                    {acc.timezone}
                  </span>
                </div>
                <div className="mt-2 text-[11px] text-slate-600">
                  {renderAccountDetails(acc)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
