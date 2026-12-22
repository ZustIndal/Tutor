"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles, Wand2 } from "lucide-react";
import { AiToolPreset } from "@/types";
import { AI_TOOL_PRESETS } from "@/data";
import { usePlatform } from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";

export function AiToolsModule() {
  const router = useRouter();
  const { setActiveAiPreset } = usePlatform();

  const launchTool = (preset: AiToolPreset) => {
    setActiveAiPreset(preset);
    router.push("/virtual-tutor");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Educator Productivity Utilities"
        eyebrowColorClass="text-[#0D94B0]"
        title="AI Tools"
        subtitle="Choose a specialized workflow to launch straight into the Virtual AI Tutor pre-configured for that output."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {AI_TOOL_PRESETS.map((tool) => (
          <article
            key={tool.id}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:border-[#EE4D62]/45 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-[#EE4D62]">
                  <Wand2 className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                  {tool.badge}
                </span>
              </div>

              <h2 className="mt-4 text-base font-extrabold text-slate-900">
                {tool.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {tool.subtitle}
              </p>

              <div className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500">
                <span className="font-bold text-slate-700">Mode:</span> {tool.mode}
              </div>
            </div>

            <button
              type="button"
              onClick={() => launchTool(tool)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition-colors group-hover:bg-[#EE4D62]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Launch in Virtual AI Tutor</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
