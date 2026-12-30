"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { BRAND_CONFIG } from "@/lib/brand";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useToasts } from "@/components/providers/PlatformProvider";
import { services } from "@/services";

interface ForgotPasswordModalProps {
  open: boolean;
  initialEmail: string;
  onClose: () => void;
}

export function ForgotPasswordModal({
  open,
  initialEmail,
  onClose,
}: ForgotPasswordModalProps) {
  const { addToast } = useToasts();
  const [resetEmail, setResetEmail] = useState(initialEmail);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (open) {
      setResetEmail(initialEmail);
      setResetSent(false);
    }
  }, [open, initialEmail]);

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    await services.auth.requestPasswordReset(resetEmail.trim());
    setResetSent(true);
    addToast({
      title: "Password reset link sent",
      description: `Recovery instructions dispatched to ${resetEmail.trim()}.`,
      variant: "success",
      category: "credentials",
    });
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Reset Educator Password"
      subtitle={`Enter your ${BRAND_CONFIG.brandName} email to receive reset instructions.`}
      maxWidthClass="max-w-md"
      closeLabel="Close password reset modal"
    >
      {resetSent ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 p-4 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
          <p className="mt-2 text-sm font-bold text-emerald-950">
            Reset link dispatched!
          </p>
          <p className="mt-1 text-xs text-emerald-800">
            We sent a recovery link to{" "}
            <span className="font-semibold">{resetEmail}</span>. Check your inbox or
            contact {BRAND_CONFIG.support.email}.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Back to Login
          </button>
        </div>
      ) : (
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reset-email-input"
              className="block text-xs font-semibold text-slate-700"
            >
              Educator Email Address
            </label>
            <input
              id="reset-email-input"
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder={BRAND_CONFIG.defaultTeacher.email}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              Send Reset Link
            </button>
          </div>
        </form>
      )}
    </ModalDialog>
  );
}
