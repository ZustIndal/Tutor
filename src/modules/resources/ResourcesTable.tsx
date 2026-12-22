import React from "react";
import { Eye, Trash2 } from "lucide-react";
import { ResourceItem } from "@/types";
import { DensityMode } from "@/components/providers/PlatformProvider";
import { cn, formatShortDate } from "@/lib/utils";
import { ResourcePipelinePills } from "./ResourcePipelinePills";

interface ResourcesTableProps {
  items: ResourceItem[];
  density: DensityMode;
  onAdvanceStatus: (id: string) => void;
  onPreview: (item: ResourceItem) => void;
  onDelete: (id: string) => void;
}

export const ResourcesTable = React.memo(function ResourcesTable({
  items,
  density,
  onAdvanceStatus,
  onPreview,
  onDelete,
}: ResourcesTableProps) {
  const rowPadding = density === "compact" ? "py-2.5" : "py-3.5";

  return (
    <div className="hidden xl:block overflow-x-auto thin-scrollbar">
      <table className="w-full min-w-[1140px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-3.5">Course Name</th>
            <th className="px-4 py-3.5">RESOURCE TITLE</th>
            <th className="px-4 py-3.5">TYPE</th>
            <th className="px-4 py-3.5">SOURCE</th>
            <th className="px-4 py-3.5">SUBJECT</th>
            <th className="px-4 py-3.5">CHAPTER</th>
            <th className="px-4 py-3.5">GRADE</th>
            <th className="px-4 py-3.5">REQUESTED DATE</th>
            <th className="px-4 py-3.5 text-right">ACTIONS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50/70">
              <td className={cn("px-4 font-medium text-slate-800", rowPadding)}>
                {item.courseName}
              </td>
              <td className={cn("px-4", rowPadding)}>
                <p className="font-bold text-slate-900">{item.title}</p>
                <ResourcePipelinePills
                  currentStatus={item.status}
                  onAdvance={() => onAdvanceStatus(item.id)}
                />
              </td>
              <td className={cn("px-4 text-xs font-semibold text-slate-700", rowPadding)}>
                {item.type}
              </td>
              <td className={cn("px-4 text-xs text-slate-600", rowPadding)}>
                {item.source}
              </td>
              <td className={cn("px-4 text-xs font-medium text-slate-800", rowPadding)}>
                {item.subject}
              </td>
              <td className={cn("px-4 text-xs text-slate-600", rowPadding)}>
                {item.chapter}
              </td>
              <td className={cn("px-4 text-xs font-medium text-slate-700", rowPadding)}>
                {item.grade}
              </td>
              <td className={cn("px-4 text-xs text-slate-600 tabular-nums", rowPadding)}>
                {formatShortDate(item.requestedDate)}
              </td>
              <td className={cn("px-4 text-right", rowPadding)}>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPreview(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#1A84E6] hover:bg-blue-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#E61E2A]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
