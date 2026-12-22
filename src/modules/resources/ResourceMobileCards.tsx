import React from "react";
import { Eye, Trash2 } from "lucide-react";
import { ResourceItem } from "@/types";
import { formatShortDate } from "@/lib/utils";
import { ResourcePipelinePills } from "./ResourcePipelinePills";

interface ResourceMobileCardsProps {
  items: ResourceItem[];
  onAdvanceStatus: (id: string) => void;
  onPreview: (item: ResourceItem) => void;
  onDelete: (id: string) => void;
}

export function ResourceMobileCards({
  items,
  onAdvanceStatus,
  onPreview,
  onDelete,
}: ResourceMobileCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 p-3.5 md:grid-cols-2 xl:hidden">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {item.courseName}
                </p>
                <h2 className="mt-0.5 text-sm font-extrabold text-slate-900">
                  {item.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label={`Delete ${item.title}`}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#E61E2A]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <ResourcePipelinePills
              currentStatus={item.status}
              onAdvance={() => onAdvanceStatus(item.id)}
            />

            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600">
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  Type / Source
                </span>
                <span className="font-semibold text-slate-800">
                  {item.type} · {item.source}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  Subject / Grade
                </span>
                <span className="font-semibold text-slate-800">
                  {item.subject} · {item.grade}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  Chapter
                </span>
                <span className="text-slate-700">{item.chapter}</span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  Requested
                </span>
                <span className="tabular-nums text-slate-700">
                  {formatShortDate(item.requestedDate)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => onPreview(item)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1A84E6] hover:bg-blue-100"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview Material
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
