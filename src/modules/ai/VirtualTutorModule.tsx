"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookmarkPlus, Bot, Copy, Download, Send, Sparkles } from "lucide-react";
import { AiToolPreset } from "@/types";
import {
  useOverlays,
  usePlatformData,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { cn, copyTextToClipboard, downloadTextFile } from "@/lib/utils";
import { generateStructuredAiResponse } from "./ai-response-generator";

interface AiMessage {
  id: string;
  role: "user" | "assistant";
  mode: AiToolPreset["mode"];
  title: string;
  content: string;
  saved?: boolean;
}

const MODES: AiToolPreset["mode"][] = [
  "Blueprint",
  "Quiz",
  "Explainer",
  "PTM Report",
  "Rubric",
  "Worksheet",
];

export function VirtualTutorModule() {
  const { activeAiPreset, setActiveAiPreset } = useOverlays();
  const { addResource } = usePlatformData();
  const { addToast } = useToasts();

  const [mode, setMode] = useState<AiToolPreset["mode"]>("Blueprint");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: "ai-welcome",
      role: "assistant",
      mode: "Blueprint",
      title: "AP Calculus BC: Polar Curves 60-Min Blueprint",
      content: `### 60-Minute Live Teaching Blueprint\n- **00–08m · Warmup Hook:** Convert (r, θ) coordinates to Cartesian points and verify quadrant symmetry.\n- **08–25m · Core Modeling:** Derive dy/dx = (dr/dθ sinθ + r cosθ) / (dr/dθ cosθ - r sinθ) live on whiteboard.\n- **25–45m · Guided Practice:** Find vertical/horizontal tangents on r = 2 + 2cos(θ) and area enclosed by inner loop.\n- **45–60m · Exit Ticket:** Assign Polar Curves Set #4 for homework verification.`,
    },
  ]);

  useEffect(() => {
    if (!activeAiPreset) return;
    setMode(activeAiPreset.mode);
    const generated = generateStructuredAiResponse(
      activeAiPreset.promptTemplate,
      activeAiPreset.mode
    );
    setMessages((prev) => [
      ...prev,
      {
        id: `usr-${Date.now()}`,
        role: "user",
        mode: activeAiPreset.mode,
        title: activeAiPreset.title,
        content: activeAiPreset.promptTemplate,
      },
      {
        id: `ast-${Date.now() + 1}`,
        role: "assistant",
        mode: activeAiPreset.mode,
        title: generated.title,
        content: generated.content,
      },
    ]);
    setActiveAiPreset(null);
  }, [activeAiPreset, setActiveAiPreset]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const prompt = input.trim();
    if (!prompt) return;
    const generated = generateStructuredAiResponse(prompt, mode);
    setMessages((prev) => [
      ...prev,
      { id: `usr-${Date.now()}`, role: "user", mode, title: prompt, content: prompt },
      {
        id: `ast-${Date.now() + 1}`,
        role: "assistant",
        mode,
        title: generated.title,
        content: generated.content,
      },
    ]);
    setInput("");
  };

  const handleCopy = async (msg: AiMessage) => {
    const ok = await copyTextToClipboard(`# ${msg.title}\n\n${msg.content}`);
    addToast(
      ok
        ? { title: "Copied to clipboard", variant: "success" }
        : { title: "Clipboard permission blocked", variant: "warning" }
    );
  };

  const handleDownloadMd = (msg: AiMessage) => {
    const slug = msg.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48);
    downloadTextFile(`${slug || "ai-outline"}.md`, `# ${msg.title}\n\n${msg.content}`);
    addToast({ title: "Downloaded Markdown (.md)", variant: "success" });
  };

  const handleSaveAsResource = (msg: AiMessage) => {
    addResource({
      courseName: "MentorArc AI Curriculum",
      title: msg.title,
      type: "AI Lesson Blueprint",
      source: "Virtual AI Tutor",
      subject: "Mathematics / Science",
      chapter: `${msg.mode} Output`,
      grade: "Grades 9–12",
      status: "Ready",
      attachmentName: "virtual-ai-tutor-outline.md",
      contentPreview: msg.content,
    });
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, saved: true } : m))
    );
  };

  return (
    <div className="flex flex-col gap-3 sm:gap-4 h-[calc(100dvh-7.5rem)] sm:h-[calc(100dvh-8.5rem)] min-h-[420px]">
      <PageHeader
        eyebrow="Intelligent Teaching Co-Pilot"
        title="Virtual AI Tutor"
        actions={
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap items-center gap-1.5">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-xs font-bold transition-colors",
                  mode === m
                    ? "border-[#4F46E5] bg-rose-50 text-[#F05232]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                {m}
              </button>
            ))}
          </div>
        }
      />

      <div className="flex flex-1 min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5 thin-scrollbar">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={cn("flex", isUser ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-3xl rounded-2xl p-4",
                    isUser
                      ? "bg-[#4F46E5] text-white"
                      : "border border-slate-200 bg-slate-50/80 text-slate-800"
                  )}
                >
                  {!isUser && (
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#141226]">
                        <Bot className="h-4 w-4 text-[#4F46E5]" />
                        {msg.title}
                      </span>
                      <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        {msg.mode}
                      </span>
                    </div>
                  )}

                  <div className="whitespace-pre-line text-sm leading-relaxed">
                    {msg.content}
                  </div>

                  {!isUser && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3">
                      <button
                        type="button"
                        onClick={() => handleCopy(msg)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadMd(msg)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
                        Download (.md)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveAsResource(msg)}
                        disabled={msg.saved}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                          msg.saved
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "bg-[#0EA5E9] text-white hover:bg-blue-700"
                        )}
                      >
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        {msg.saved ? "Saved to Resources" : "Save as Resource"}
                      </button>
                      {msg.saved && (
                        <Link
                          href="/resources"
                          className="ml-1 text-xs font-bold text-[#0EA5E9] hover:underline"
                        >
                          View in Resource Management →
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSend}
          className="border-t border-slate-200 bg-slate-50/70 p-3.5"
        >
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-[#4F46E5]">
              <Sparkles className="h-3.5 w-3.5" />
              {mode}
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask Virtual AI Tutor to craft a ${mode.toLowerCase()} (e.g., "Gauss's Law 60-min class outline")...`}
              className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0EA5E9] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Generate AI response"
              className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#4F46E5] px-5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#4338CA]"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Generate</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
