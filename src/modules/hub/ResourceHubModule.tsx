"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, MessageSquareHeart } from "lucide-react";
import { BRAND_CONFIG } from "@/lib/brand";
import dynamic from "next/dynamic";
import { CurriculumRegion, ReleaseNoteRegion, TestBlueprintDoc } from "@/types";
import { CURRICULUM_REGIONS } from "@/data";
import {
  usePreferences,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { HubTopBar } from "./HubTopBar";
import { AccordionId, HubNavbar, HubSectionView } from "./HubNavbar";
import { HubCurriculumAccordions } from "./HubCurriculumAccordions";
import { HubEditorialSection } from "./HubEditorialSection";
import { HubStaticSections } from "./HubStaticSections";
import { HubFooter } from "./HubFooter";

const HubModals = dynamic(
  () => import("./HubModals").then((m) => m.HubModals),
  { ssr: false }
);

export function ResourceHubModule() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { teacher, logout } = usePreferences();
  const { addToast } = useToasts();

  const [activeNav, setActiveNav] = useState<HubSectionView>("home");
  const [openAccordion, setOpenAccordion] = useState<AccordionId | null>("curriculum");

  const [selectedRegion, setSelectedRegion] = useState<CurriculumRegion | null>(null);
  const [selectedTestDoc, setSelectedTestDoc] = useState<TestBlueprintDoc | null>(null);
  const [selectedReleaseNote, setSelectedReleaseNote] =
    useState<ReleaseNoteRegion | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [lessonPlansOpen, setLessonPlansOpen] = useState(false);

  useEffect(() => {
    const regionParam = searchParams.get("region");
    if (regionParam) {
      const found = CURRICULUM_REGIONS.find((r) => r.id === regionParam);
      if (found) {
        setOpenAccordion("curriculum");
        setSelectedRegion(found);
      }
    }
  }, [searchParams]);

  const handleSignOut = () => {
    logout();
    addToast({
      title: "Signed out of MentorArc",
      variant: "info",
      category: "credentials",
    });
    router.push("/login");
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F7F7FC] text-[#141226]">
      <HubTopBar teacherName={teacher.name} onSignOut={handleSignOut} />

      <HubNavbar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        onJumpToAccordion={(id) => {
          setActiveNav("home");
          setOpenAccordion(id);
        }}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-8 shadow-xs">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-[#F05232]">
                <BookOpen className="h-3.5 w-3.5" />
                {BRAND_CONFIG.brandName} Educator Knowledge Portal
              </span>
              <h1 className="fluid-h1 mt-2 font-extrabold text-slate-900">
                Curriculum Frameworks, Policies &amp; Academic Release Notes
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Standardized global syllabi across US, UK, Australia, Singapore, Canada, New Zealand, and CBSE cohorts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:border-[#4F46E5] hover:bg-rose-50 hover:text-[#F05232]"
            >
              <MessageSquareHeart className="h-4 w-4 text-[#4F46E5]" />
              Rate Content Quality
            </button>
          </div>
        </section>

        <HubStaticSections
          activeNav={activeNav}
          onBackHome={() => setActiveNav("home")}
        />

        <HubCurriculumAccordions
          openAccordion={openAccordion}
          onToggleAccordion={(id) =>
            setOpenAccordion((prev) => (prev === id ? null : id))
          }
          onSelectRegion={setSelectedRegion}
          onSelectTestDoc={setSelectedTestDoc}
          onExternalLinkClick={(label, url, region) =>
            addToast({
              title: `External Redirect: ${label}`,
              description: `Opening ${url} (${region})`,
              variant: "info",
            })
          }
        />

        <HubEditorialSection
          onOpenLessonPlans={() => setLessonPlansOpen(true)}
          onOpenFeedback={() => setFeedbackOpen(true)}
          onSelectReleaseNote={setSelectedReleaseNote}
        />
      </main>

      <HubFooter
        onSelectSection={setActiveNav}
        onOpenFeedback={() => setFeedbackOpen(true)}
        onStudentPortalClick={() =>
          addToast({
            title: "Student Portal Link",
            description: "Students access live classes at learn.mentorarc.io",
            variant: "info",
          })
        }
      />

      <HubModals
        selectedRegion={selectedRegion}
        onCloseRegion={() => setSelectedRegion(null)}
        selectedTestDoc={selectedTestDoc}
        onCloseTestDoc={() => setSelectedTestDoc(null)}
        selectedReleaseNote={selectedReleaseNote}
        onCloseReleaseNote={() => setSelectedReleaseNote(null)}
        lessonPlansOpen={lessonPlansOpen}
        onCloseLessonPlans={() => setLessonPlansOpen(false)}
        feedbackOpen={feedbackOpen}
        onCloseFeedback={() => setFeedbackOpen(false)}
      />
    </div>
  );
}
