"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Globe2,
  Layers,
  Loader2,
  Sparkles,
  TrendingUp,
  UserPlus,
  Video,
} from "lucide-react";
import { BRAND_CONFIG } from "@/lib/brand";
import { ROLE_PORTAL_META } from "@/lib/navigation";
import { UserRole } from "@/types";
import { MentorArcLogo } from "@/components/brand/MentorArcLogo";
import { LoginHeroIllustration } from "@/components/brand/HeroIllustrations";
import {
  usePlatformData,
  usePreferences,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { services } from "@/services";
import { cn } from "@/lib/utils";
import { ForgotPasswordModal } from "./ForgotPasswordModal";

const HERO_BULLETS = [
  {
    icon: Globe2,
    text: "Teach students across 14+ global timezones with automatic schedule conversion",
  },
  {
    icon: Video,
    text: "Go live in one click with pre-flight audio, stylus & whiteboard diagnostics",
  },
  {
    icon: Layers,
    text: "Manage lectures, homework grading, PTMs & resources in one unified workspace",
  },
  {
    icon: TrendingUp,
    text: "Track learner growth and draft AI-assisted parent feedback effortlessly",
  },
];

export function LoginView() {
  const router = useRouter();
  const { login } = usePreferences();
  const { accounts, switchRoleDemo } = usePlatformData();
  const { addToast } = useToasts();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [showAutofillHint, setShowAutofillHint] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleQuickDemoLogin = async () => {
    setIsSubmitting(true);
    try {
      const session = await services.auth.loginDemo("tutor");
      login(session.token, "tutor", session.account?.id);
      addToast({
        title: `Welcome back, ${session.account?.name ?? session.teacher.name}`,
        description: "Loaded Tutor TMS · Lectures Acceptance.",
        variant: "success",
        category: "credentials",
      });
      router.push(ROLE_PORTAL_META.tutor.homeHref);
    } catch (err) {
      addToast({
        title: "Demo login failed",
        description: err instanceof Error ? err.message : "Unable to start demo session.",
        variant: "error",
        category: "credentials",
      });
      setIsSubmitting(false);
    }
  };

  const autofillDemoCredentials = () => {
    setEmail(BRAND_CONFIG.defaultTeacher.email);
    setPassword(BRAND_CONFIG.defaultTeacher.demoPassword);
    setErrors({});
    setShowAutofillHint(false);
    addToast({
      title: "Demo credentials autofilled",
      description: "Click Login to enter your educator workspace.",
      variant: "info",
      category: "credentials",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Educator email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShowAutofillHint(true);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    services.auth
      .login({ email: trimmedEmail, password })
      .then((session) => {
        const matchedAccount =
          accounts.find(
            (acc) => acc.email.toLowerCase() === trimmedEmail.toLowerCase()
          ) ?? session.account;

        if (matchedAccount?.status === "pending_approval") {
          addToast({
            title: "Account awaiting Admin approval",
            description:
              "Your tutor application is pending review by Academic Operations.",
            variant: "info",
            category: "credentials",
          });
          setIsSubmitting(false);
          return;
        }

        if (matchedAccount?.status === "rejected") {
          addToast({
            title: "Account access declined",
            description: "Please contact support or Admin Operations.",
            variant: "error",
            category: "credentials",
          });
          setIsSubmitting(false);
          return;
        }

        const targetRole: UserRole = matchedAccount?.role ?? "tutor";
        const targetMeta = ROLE_PORTAL_META[targetRole];
        login(session.token, targetRole, matchedAccount?.id);
        addToast({
          title: `Signed in as ${matchedAccount?.name ?? session.teacher.name}`,
          description: `Opening ${targetMeta.label}`,
          variant: "success",
          category: "credentials",
        });
        router.push(targetMeta.homeHref);
      })
      .catch((err) => {
        addToast({
          title: "Sign in failed",
          description: err instanceof Error ? err.message : "Invalid credentials.",
          variant: "error",
          category: "credentials",
        });
        setIsSubmitting(false);
      });
  };

  const emailActive = emailFocused || email.length > 0;
  const passwordActive = passwordFocused || password.length > 0;

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#EEF2F6] lg:grid lg:grid-cols-[55%_45%]">
      {/* LEFT PANEL (55% Desktop) */}
      <div className="relative flex flex-col justify-between px-4 py-5 sm:px-10 sm:py-6 lg:min-h-[100dvh] lg:px-14 lg:pb-16">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleQuickDemoLogin}
            className="group inline-flex items-center gap-1.5 rounded-full border border-slate-300/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs backdrop-blur-sm transition-all hover:border-[#4F46E5]/50 hover:bg-white hover:text-[#F05232] sm:px-3.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#4F46E5]" />
            <span>Quick Demo Login</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>

          <span className="hidden sm:inline-block text-xs font-medium text-slate-500">
            Support:{" "}
            <a
              href={`mailto:${BRAND_CONFIG.support.email}`}
              className="text-[#0EA5E9] hover:underline"
            >
              {BRAND_CONFIG.support.email}
            </a>
          </span>
        </div>

        {/* Centered Login Card */}
        <div className="mx-auto my-6 w-full max-w-[440px] sm:my-8">
          <div className="rounded-2xl border border-white/80 bg-white p-5 sm:p-8 lg:p-9 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.12)]">
            <div className="mb-7">
              <MentorArcLogo size="lg" />
              <p className="mt-3 text-sm font-medium text-slate-500">
                Sign in to your educator dashboard
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <div className="relative">
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    className={cn(
                      "peer block w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-colors",
                      errors.email
                        ? "border-rose-500 focus:border-rose-600"
                        : "border-slate-300 focus:border-[#0EA5E9]"
                    )}
                  />
                  <label
                    htmlFor="login-email"
                    className={cn(
                      "pointer-events-none absolute left-3.5 bg-white px-1.5 transition-all duration-150",
                      emailActive
                        ? "-top-2.5 text-[11px] font-semibold"
                        : "top-3.5 text-sm text-slate-400",
                      errors.email
                        ? "text-rose-600"
                        : emailFocused
                        ? "text-[#0EA5E9]"
                        : "text-slate-500"
                    )}
                  >
                    Email ID
                  </label>
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password)
                        setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    aria-invalid={Boolean(errors.password)}
                    className={cn(
                      "peer block w-full rounded-xl border bg-white py-3.5 pl-4 pr-11 text-sm text-slate-900 outline-none transition-colors",
                      errors.password
                        ? "border-rose-500 focus:border-rose-600"
                        : "border-slate-300 focus:border-[#0EA5E9]"
                    )}
                  />
                  <label
                    htmlFor="login-password"
                    className={cn(
                      "pointer-events-none absolute left-3.5 bg-white px-1.5 transition-all duration-150",
                      passwordActive
                        ? "-top-2.5 text-[11px] font-semibold"
                        : "top-3.5 text-sm text-slate-400",
                      errors.password
                        ? "text-rose-600"
                        : passwordFocused
                        ? "text-[#0EA5E9]"
                        : "text-slate-500"
                    )}
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.password}
                  </p>
                )}
              </div>

              {showAutofillHint && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
                  Need test credentials?{" "}
                  <button
                    type="button"
                    onClick={autofillDemoCredentials}
                    className="font-bold text-[#0EA5E9] underline underline-offset-2 hover:text-blue-700"
                  >
                    Autofill demo teacher credentials
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between pt-0.5">
                <button
                  type="button"
                  onClick={autofillDemoCredentials}
                  className="text-xs font-medium text-slate-400 hover:text-slate-600"
                >
                  Use demo account
                </button>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-xs font-semibold text-[#0EA5E9] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(238,77,98,0.65)] transition-all hover:bg-[#4338CA] active:scale-[0.99] disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing into TMS...</span>
                  </>
                ) : (
                  <span>Login</span>
                )}
              </button>
            </form>

            {/* Register & Multi-Role Portal Switcher */}
            <div className="mt-5 border-t border-slate-100 pt-4 space-y-3">
              <Link
                href="/register"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 text-xs font-bold text-slate-800 transition-colors hover:border-[#0EA5E9]/40 hover:bg-blue-50/60 hover:text-[#0EA5E9]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Register as Tutor, Student, or Parent</span>
              </Link>

              <div>
                <p className="mb-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Instant Demo Portals
                </p>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {(["tutor", "student", "parent", "admin"] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        switchRoleDemo(r);
                        router.push(ROLE_PORTAL_META[r].homeHref);
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-bold capitalize text-slate-700 hover:border-[#4F46E5]/50 hover:bg-rose-50/60 hover:text-[#F05232]"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden lg:block h-4" />
      </div>

      {/* RIGHT PANEL (45% Desktop) */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#E57266] via-[#C94B49] to-[#9B3532] p-6 sm:p-10 lg:min-h-[100dvh] lg:p-12 lg:pb-16 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-8 top-1/4 h-48 w-48 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(254,205,211,0.2) 0%, rgba(254,205,211,0) 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-56 w-72 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.45) 1.5px, transparent 1.5px)",
            backgroundSize: "14px 14px",
            maskImage: "radial-gradient(circle at bottom right, black, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(circle at bottom right, black, transparent 75%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-xl aspect-[640/500] overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-2xl">
          <LoginHeroIllustration />
        </div>

        <div className="relative z-10 mt-8 pb-6">
          <h1 className="fluid-hero-title font-extrabold tracking-tight text-white">
            Welcome to a world-class teaching platform.
          </h1>
          <ul className="mt-5 space-y-3">
            {HERO_BULLETS.map((bullet, idx) => {
              const Icon = bullet.icon;
              return (
                <li key={idx} className="flex items-start gap-3 text-sm text-rose-50/95">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/15 backdrop-blur-xs">
                    <Icon className="h-3.5 w-3.5 text-white" />
                  </span>
                  <span className="leading-snug">{bullet.text}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Copyright straddling bottom split seam */}
      <footer className="pointer-events-none relative lg:absolute lg:bottom-4 lg:left-0 lg:right-0 z-20 flex justify-center py-4 lg:py-0">
        <div className="pointer-events-auto rounded-full border border-white/60 bg-white/85 px-4 py-1.5 text-xs font-medium text-slate-600 shadow-sm backdrop-blur-md">
          {BRAND_CONFIG.copyright}
        </div>
      </footer>

      {forgotOpen && (
        <ForgotPasswordModal
          open={forgotOpen}
          initialEmail={email}
          onClose={() => setForgotOpen(false)}
        />
      )}
    </div>
  );
}
