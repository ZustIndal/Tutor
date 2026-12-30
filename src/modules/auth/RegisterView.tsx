"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { BRAND_CONFIG, TIMEZONE_OPTIONS, TimezoneCode } from "@/lib/brand";
import { UserRole } from "@/types";
import { MentorArcLogo } from "@/components/brand/MentorArcLogo";
import { LoginHeroIllustration } from "@/components/brand/HeroIllustrations";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import { cn } from "@/lib/utils";

type RegisterRole = Exclude<UserRole, "admin">;

const ROLE_CARDS: Array<{
  role: RegisterRole;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    role: "tutor",
    title: "Tutor",
    subtitle: "Requires Admin approval",
    icon: Sparkles,
  },
  {
    role: "student",
    title: "Student",
    subtitle: "Instant portal access",
    icon: GraduationCap,
  },
  {
    role: "parent",
    title: "Parent",
    subtitle: "Manage child & PTMs",
    icon: Users,
  },
];

export function RegisterView() {
  const router = useRouter();
  const { registerAccount } = usePlatformData();

  const [role, setRole] = useState<RegisterRole>("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [timezone, setTimezone] = useState<TimezoneCode>("EST");

  // Role-specific fields
  const [subjectsText, setSubjectsText] = useState("Mathematics, Physics");
  const [bio, setBio] = useState("");
  const [grade, setGrade] = useState("Grade 11");
  const [parentEmail, setParentEmail] = useState("");
  const [linkedStudentName, setLinkedStudentName] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [pendingTutorSuccess, setPendingTutorSuccess] = useState<{
    name: string;
    email: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Full name is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setError(null);

    const parsedSubjects = subjectsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const result = registerAccount({
      name,
      email,
      password,
      role,
      timezone,
      subjects: role === "tutor" ? parsedSubjects : undefined,
      bio: role === "tutor" ? bio.trim() : undefined,
      grade: role !== "tutor" ? grade : undefined,
      parentEmail: role === "student" ? parentEmail.trim() : undefined,
      linkedStudentName: role === "parent" ? linkedStudentName.trim() : undefined,
    });

    if (result.requiresApproval) {
      setPendingTutorSuccess({
        name: result.account.name,
        email: result.account.email,
      });
    } else if (role === "student") {
      router.push("/student");
    } else {
      router.push("/parent");
    }
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#EEF2F6] lg:grid lg:grid-cols-[55%_45%]">
      {/* LEFT PANEL */}
      <div className="relative flex flex-col justify-between px-4 py-5 sm:px-10 sm:py-6 lg:min-h-[100dvh] lg:px-14 lg:pb-16">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-white hover:text-[#F05232]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </Link>

          <span className="text-xs font-medium text-slate-500">
            Support: <span className="text-[#0EA5E9]">{BRAND_CONFIG.support.email}</span>
          </span>
        </div>

        <div className="mx-auto my-6 w-full max-w-[500px]">
          <div className="rounded-2xl border border-white/80 bg-white p-5 sm:p-8 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.12)]">
            <div className="mb-5">
              <MentorArcLogo size="md" />
              <h1 className="mt-3 text-xl font-extrabold text-slate-900">
                Create your {BRAND_CONFIG.brandName} account
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Select your role to launch your personalized portal or apply as an educator.
              </p>
            </div>

            {pendingTutorSuccess ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h2 className="mt-3 text-base font-extrabold text-emerald-950">
                  Tutor Application Submitted!
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-800">
                  <strong>{pendingTutorSuccess.name}</strong> ({pendingTutorSuccess.email}) is now in the{" "}
                  <strong>Pending Approval</strong> queue. An Academic Operations Admin reviews qualifications before activating live classes.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#4F46E5]" />
                    Review in Admin Portal
                  </Link>
                  <Link
                    href="/login"
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Return to Login
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Role Selector */}
                <div className="grid grid-cols-3 gap-2">
                  {ROLE_CARDS.map((card) => {
                    const Icon = card.icon;
                    const active = role === card.role;
                    return (
                      <button
                        key={card.role}
                        type="button"
                        onClick={() => setRole(card.role)}
                        className={cn(
                          "flex flex-col items-start rounded-xl border p-2.5 text-left transition-all",
                          active
                            ? "border-[#4F46E5] bg-rose-50/70 shadow-2xs"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4",
                            active ? "text-[#F05232]" : "text-slate-400"
                          )}
                        />
                        <span className="mt-1.5 text-xs font-extrabold text-slate-900">
                          {card.title}
                        </span>
                        <span className="text-[10px] text-slate-500 leading-tight">
                          {card.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Priya Nair"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Timezone
                    </label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value as TimezoneCode)}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    >
                      {TIMEZONE_OPTIONS.map((tz) => (
                        <option key={tz.code} value={tz.code}>
                          {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Password *
                    </label>
                    <div className="relative mt-1">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-3 pr-9 text-sm focus:border-[#0EA5E9] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Role-Specific Fields */}
                {role === "tutor" && (
                  <div className="space-y-3 rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Subjects &amp; Curricula
                      </label>
                      <input
                        type="text"
                        value={subjectsText}
                        onChange={(e) => setSubjectsText(e.target.value)}
                        placeholder="AP Calculus, Physics, GCSE Maths"
                        className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Qualifications / Teaching Bio
                      </label>
                      <textarea
                        rows={2}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Brief summary of degrees, exam boards, and teaching experience..."
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs"
                      />
                    </div>
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-amber-800">
                      <UserCheck className="h-3.5 w-3.5 shrink-0" />
                      Educator accounts require Admin &amp; Academic Ops verification before activation.
                    </p>
                  </div>
                )}

                {role === "student" && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Grade / Year
                      </label>
                      <select
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                      >
                        <option>Grade 8</option>
                        <option>Grade 9</option>
                        <option>Grade 10</option>
                        <option>Grade 11</option>
                        <option>Grade 12</option>
                        <option>Year 12 / A-Level</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Parent Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={parentEmail}
                        onChange={(e) => setParentEmail(e.target.value)}
                        placeholder="parent@example.com"
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                      />
                    </div>
                  </div>
                )}

                {role === "parent" && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Child&apos;s Full Name
                      </label>
                      <input
                        type="text"
                        value={linkedStudentName}
                        onChange={(e) => setLinkedStudentName(e.target.value)}
                        placeholder="e.g., Aarav Sharma"
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Child&apos;s Grade
                      </label>
                      <select
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                      >
                        <option>Grade 8</option>
                        <option>Grade 9</option>
                        <option>Grade 10</option>
                        <option>Grade 11</option>
                        <option>Grade 12</option>
                      </select>
                    </div>
                  </div>
                )}

                {error && (
                  <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#4338CA]"
                >
                  <span>
                    {role === "tutor"
                      ? "Submit Tutor Application"
                      : `Register & Enter ${role === "student" ? "Student" : "Parent"} Portal`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            <p className="mt-4 text-center text-xs text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-bold text-[#0EA5E9] hover:underline">
                Sign in here
              </Link>
            </p>
          </div>
        </div>

        <div className="hidden lg:block h-4" />
      </div>

      {/* RIGHT PANEL */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#E57266] via-[#C94B49] to-[#9B3532] p-6 sm:p-10 lg:min-h-[100dvh] lg:p-12 lg:pb-16 text-white">
        <div className="relative z-10 mx-auto w-full max-w-xl aspect-[640/500] overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-2xl">
          <LoginHeroIllustration />
        </div>

        <div className="relative z-10 mt-8 pb-6 space-y-3">
          <h2 className="fluid-hero-title font-extrabold tracking-tight text-white">
            One platform for Educators, Students, Parents &amp; Operations.
          </h2>
          <p className="text-sm text-rose-50/90 leading-relaxed">
            Students and parents receive instant access to classes, homework, and PTM bookings, while Academic Operations verifies every tutor application before going live.
          </p>
        </div>
      </div>

      <footer className="pointer-events-none relative lg:absolute lg:bottom-4 lg:left-0 lg:right-0 z-20 flex justify-center py-4 lg:py-0">
        <div className="pointer-events-auto rounded-full border border-white/60 bg-white/85 px-4 py-1.5 text-xs font-medium text-slate-600 shadow-sm backdrop-blur-md">
          {BRAND_CONFIG.copyright}
        </div>
      </footer>
    </div>
  );
}
