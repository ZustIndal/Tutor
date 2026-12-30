"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Globe,
  Mail,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { RegisteredAccount } from "@/types";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

interface AdminTutorApprovalsProps {
  tutors: RegisteredAccount[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

type TutorFilter = "all" | RegisteredAccount["status"];

const STATUS_LABEL: Record<RegisteredAccount["status"], string> = {
  pending_approval: "Pending Approval",
  active: "Active",
  rejected: "Declined",
};

export function AdminTutorApprovals({
  tutors,
  onApprove,
  onReject,
}: AdminTutorApprovalsProps) {
  const [filter, setFilter] = useState<TutorFilter>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(
    () => ({
      all: tutors.length,
      pending_approval: tutors.filter((t) => t.status === "pending_approval")
        .length,
      active: tutors.filter((t) => t.status === "active").length,
      rejected: tutors.filter((t) => t.status === "rejected").length,
    }),
    [tutors]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tutors.filter((t) => {
      if (filter !== "all" && t.status !== filter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.timezone.toLowerCase().includes(q) ||
        (t.subjects?.join(" ").toLowerCase().includes(q) ?? false)
      );
    });
  }, [tutors, filter, query]);

  const pendingList = filtered.filter((t) => t.status === "pending_approval");
  const reviewedList = filtered.filter((t) => t.status !== "pending_approval");

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      {/* Unified Header + Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-extrabold text-[#141226]">
            Tutor Applications &amp; Verification ({filtered.length})
          </h2>
          <p className="text-xs text-slate-500">
            Educators registered via /register remain pending until verified by
            Academic Operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "pending_approval", label: "Pending" },
                { id: "active", label: "Active" },
                { id: "rejected", label: "Declined" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                  filter === opt.id
                    ? "bg-[#141226] text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                )}
              >
                {opt.label}{" "}
                <span className="tabular-nums opacity-75">
                  ({counts[opt.id]})
                </span>
              </button>
            ))}
          </div>

          <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search educator, subject..."
              className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-xs font-bold text-slate-700">
            No tutor applications match the current filter.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pending Queue */}
          {pendingList.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                Awaiting Review ({pendingList.length})
              </h3>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {pendingList.map((tutor) => (
                  <article
                    key={tutor.id}
                    className="rounded-2xl border border-amber-200/80 bg-amber-50/20 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#F05232] text-xs font-extrabold text-white">
                          {tutor.initials}
                        </div>
                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-extrabold text-slate-900">
                            {tutor.name}
                          </h4>
                          <p className="flex items-center gap-1.5 truncate text-xs text-slate-500">
                            <Mail className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{tutor.email}</span>
                          </p>
                        </div>
                      </div>
                      <StatusBadge label={STATUS_LABEL[tutor.status]} />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-0.5 font-semibold">
                        <Globe className="h-3 w-3 text-[#0EA5E9]" />
                        {tutor.timezone}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-0.5 font-medium tabular-nums">
                        <Clock3 className="h-3 w-3 text-slate-400" />
                        Applied {tutor.createdAt}
                      </span>
                      {tutor.subjects?.map((sub) => (
                        <span
                          key={sub}
                          className="rounded-lg bg-indigo-50 px-2 py-0.5 font-semibold text-[#4338CA]"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>

                    {tutor.bio && (
                      <p className="mt-3 rounded-xl border border-slate-100 bg-white p-3 text-xs leading-relaxed text-slate-600">
                        {tutor.bio}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-amber-100 pt-3">
                      <button
                        type="button"
                        onClick={() => onReject(tutor.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-[#F05232] transition-colors hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Decline
                      </button>
                      <button
                        type="button"
                        onClick={() => onApprove(tutor.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve Tutor
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Reviewed Educators */}
          {reviewedList.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Reviewed Educators ({reviewedList.length})
              </h3>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {reviewedList.map((tutor) => (
                  <div
                    key={tutor.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-xs font-extrabold text-slate-700">
                        {tutor.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {tutor.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {tutor.subjects?.join(", ") || "General"} ·{" "}
                          {tutor.timezone}
                        </p>
                        {tutor.status === "rejected" && (
                          <button
                            type="button"
                            onClick={() => onApprove(tutor.id)}
                            className="mt-1.5 text-[11px] font-bold text-emerald-700 hover:underline"
                          >
                            Re-approve Account
                          </button>
                        )}
                      </div>
                    </div>
                    <StatusBadge label={STATUS_LABEL[tutor.status]} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
