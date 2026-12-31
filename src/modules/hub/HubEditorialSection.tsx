import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { ReleaseNoteRegion } from "@/types";
import { HUB_TOPICS, RELEASE_NOTES_REGIONS } from "@/data";
import {
  getDefaultHubContent,
  loadHubContent,
  subscribeHubContent,
} from "@/modules/hub/hub-content-store";

interface HubEditorialSectionProps {
  onOpenLessonPlans: () => void;
  onOpenFeedback: () => void;
  onSelectReleaseNote: (rn: ReleaseNoteRegion) => void;
}

export function HubEditorialSection({
  onOpenLessonPlans,
  onOpenFeedback,
  onSelectReleaseNote,
}: HubEditorialSectionProps) {
  const [announcements, setAnnouncements] = useState(
    () => getDefaultHubContent().announcements
  );

  useEffect(() => {
    const sync = () => setAnnouncements(loadHubContent().announcements);
    sync();
    return subscribeHubContent(sync);
  }, []);

  return (
    <section className="deferred-card grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-2">
        <h2 className="text-base font-extrabold text-slate-900">
          Editorial Announcements &amp; Academic Updates
        </h2>
        <div className="mt-4 space-y-3">
          {announcements.map((ann) => (
            <div
              key={ann.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-[#F05232]">
                  {ann.tag}
                </span>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {ann.date}
                </span>
              </div>
              <h3 className="mt-2 text-sm font-bold text-slate-900">{ann.title}</h3>
              <p className="mt-1 text-xs text-slate-600">{ann.summary}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-base font-extrabold text-slate-900">
            Quick Teaching Topics
          </h2>
          <ul className="mt-3 space-y-2 text-xs text-slate-600">
            {HUB_TOPICS.map((topic) => (
              <li key={topic} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0EA5E9]" />
                <span>{topic}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onOpenLessonPlans}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#F05232] hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Explore Curated Lesson Plans →
            </button>
            <button
              type="button"
              onClick={onOpenFeedback}
              className="text-xs font-semibold text-[#0EA5E9] hover:underline"
            >
              5-Star Feedback
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-base font-extrabold text-slate-900">
            Academic Content Release Notes
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Select a regional curriculum track to inspect recent updates:
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {RELEASE_NOTES_REGIONS.map((rn) => (
              <button
                key={rn.id}
                type="button"
                onClick={() => onSelectReleaseNote(rn)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-800 hover:border-[#4F46E5] hover:bg-rose-50 hover:text-[#F05232]"
              >
                <span>{rn.code}</span>
                <span className="text-[10px] font-medium text-slate-400">
                  {rn.version}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
