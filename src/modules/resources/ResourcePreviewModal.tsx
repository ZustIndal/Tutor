"use client";

import React from "react";
import { Download } from "lucide-react";
import { ResourceItem } from "@/types";
import { usePlatform } from "@/components/providers/PlatformProvider";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { downloadTextFile } from "@/lib/utils";

interface ResourcePreviewModalProps {
  item: ResourceItem | null;
  onClose: () => void;
}

export function ResourcePreviewModal({ item, onClose }: ResourcePreviewModalProps) {
  const { addToast } = usePlatform();
  if (!item) return null;

  return (
    <ModalDialog
      open={Boolean(item)}
      onClose={onClose}
      title={item.title}
      subtitle={`${item.courseName} · ${item.chapter} (${item.grade})`}
      badge={<StatusBadge label={item.status} className="text-[10px]" />}
      closeLabel="Close resource preview"
    >
      <div className="whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
        {item.contentPreview}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-500">
          File: <strong>{item.attachmentName || "resource-outline.md"}</strong>
        </span>
        <button
          type="button"
          onClick={() => {
            downloadTextFile(
              `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`,
              `# ${item.title}\n\nCourse: ${item.courseName}\nSubject: ${item.subject}\nChapter: ${item.chapter}\nGrade: ${item.grade}\n\n${item.contentPreview}`
            );
            addToast({
              title: "Resource downloaded",
              description: `Saved ${item.title}`,
              variant: "success",
            });
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1A84E6] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
        >
          <Download className="h-3.5 w-3.5" />
          Download Material
        </button>
      </div>
    </ModalDialog>
  );
}
