"use client";

import React, { useState } from "react";
import { CalendarOff, Plus, Trash2 } from "lucide-react";
import { BlockedDateRange } from "@/types";
import { formatShortDate } from "@/lib/utils";

interface BlockedDatesSectionProps {
  blockedDates: BlockedDateRange[];
  onAdd: (start: string, end: string, reason: string) => void;
  onRemove: (id: string) => void;
}

export function BlockedDatesSection({
  blockedDates,
  onAdd,
  onRemove,
}: BlockedDatesSectionProps) {
  const [blockStart, setBlockStart] = useState("2027-01-12");
  const [blockEnd, setBlockEnd] = useState("2027-01-14");
  const [blockReason, setBlockReason] = useState("");

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockStart || !blockEnd) return;
    onAdd(blockStart, blockEnd, blockReason.trim() || "Time Off");
    setBlockReason("");
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex items-center gap-2">
        <CalendarOff className="h-4 w-4 text-[#EE4D62]" />
        <h2 className="text-sm font-bold text-slate-900">
          Time Off &amp; Blocked Vacation Windows
        </h2>
      </div>

      <form
        onSubmit={handleAddBlock}
        className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Start Date
          </label>
          <input
            type="date"
            required
            value={blockStart}
            onChange={(e) => setBlockStart(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            End Date
          </label>
          <input
            type="date"
            required
            value={blockEnd}
            onChange={(e) => setBlockEnd(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Reason
          </label>
          <input
            type="text"
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
            placeholder="Family travel, academic conference..."
            className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-800"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Block Dates
          </button>
        </div>
      </form>

      <div className="mt-4 space-y-2">
        {blockedDates.length === 0 ? (
          <p className="text-xs text-slate-500">No vacation windows blocked right now.</p>
        ) : (
          blockedDates.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2.5"
            >
              <div>
                <p className="text-xs font-bold text-slate-900">{b.reason}</p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {formatShortDate(b.startDate)} → {formatShortDate(b.endDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(b.id)}
                aria-label={`Remove blocked dates ${b.reason}`}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#E61E2A]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
