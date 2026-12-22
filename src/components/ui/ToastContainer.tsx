"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useToasts } from "@/components/providers/ToastProvider";
import { cn } from "@/lib/utils";

export function ToastContainer() {
  const { toasts, dismissToast } = useToasts();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-3 left-3 right-3 z-[110] flex flex-col gap-2 sm:left-auto sm:top-20 sm:right-5 sm:w-full sm:max-w-sm"
    >
      {toasts.map((toast) => {
        const variant = toast.variant ?? "info";
        const Icon =
          variant === "success"
            ? CheckCircle2
            : variant === "warning"
            ? AlertTriangle
            : variant === "error"
            ? XCircle
            : Info;

        const iconStyle =
          variant === "success"
            ? "text-emerald-400 bg-emerald-500/15"
            : variant === "warning"
            ? "text-amber-400 bg-amber-500/15"
            : variant === "error"
            ? "text-rose-400 bg-rose-500/15"
            : "text-cyan-400 bg-cyan-500/15";

        const accentBorder =
          variant === "success"
            ? "border-l-emerald-500"
            : variant === "warning"
            ? "border-l-amber-500"
            : variant === "error"
            ? "border-l-rose-500"
            : "border-l-[#1A84E6]";

        return (
          <div
            key={toast.id}
            role={variant === "error" ? "alert" : "status"}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-2xl border border-slate-800/80 border-l-4 bg-slate-900/95 p-3.5 text-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.45)] gpu-transition",
              accentBorder
            )}
          >
            <span className={cn("mt-0.5 shrink-0 rounded-lg p-1.5", iconStyle)}>
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-slate-300">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
