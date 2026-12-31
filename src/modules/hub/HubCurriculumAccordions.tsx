import React, { useEffect, useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import { CurriculumRegion, TestBlueprintDoc } from "@/types";
import {
  CURRICULUM_REGIONS,
  TEST_BLUEPRINT_DOCS,
} from "@/data";
import {
  getDefaultHubContent,
  loadHubContent,
  subscribeHubContent,
} from "@/modules/hub/hub-content-store";
import { cn } from "@/lib/utils";
import { AccordionId } from "./HubNavbar";

interface HubCurriculumAccordionsProps {
  openAccordion: AccordionId | null;
  onToggleAccordion: (id: AccordionId) => void;
  onSelectRegion: (region: CurriculumRegion) => void;
  onSelectTestDoc: (doc: TestBlueprintDoc) => void;
  onExternalLinkClick: (label: string, url: string, region: string) => void;
}

export function HubCurriculumAccordions({
  openAccordion,
  onToggleAccordion,
  onSelectRegion,
  onSelectTestDoc,
  onExternalLinkClick,
}: HubCurriculumAccordionsProps) {
  const [hubContent, setHubContent] = useState(getDefaultHubContent);

  useEffect(() => {
    const sync = () => setHubContent(loadHubContent());
    sync();
    return subscribeHubContent(sync);
  }, []);

  const accordionCardClass = (id: AccordionId) =>
    cn(
      "overflow-hidden rounded-2xl border bg-white shadow-xs transition-all",
      openAccordion === id
        ? "border-slate-200 border-b-4 border-b-[#F05232]"
        : "border-slate-200/80"
    );

  return (
    <section aria-label="Curriculum and Resources Accordion" className="space-y-3">
      {/* 1. Curriculum */}
      <div className={accordionCardClass("curriculum")}>
        <button
          type="button"
          aria-expanded={openAccordion === "curriculum"}
          onClick={() => onToggleAccordion("curriculum")}
          className="flex w-full items-center justify-between px-6 py-4 text-left"
        >
          <span className="text-base font-extrabold text-slate-900">1. Curriculum</span>
          <ChevronDown
            className={cn(
              "h-5 w-5 text-slate-500 transition-transform",
              openAccordion === "curriculum" ? "rotate-180 text-[#F05232]" : ""
            )}
          />
        </button>

        {openAccordion === "curriculum" && (
          <div className="border-t border-slate-100 px-6 pb-6 pt-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {CURRICULUM_REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => onSelectRegion(reg)}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-all hover:border-[#F05232] hover:bg-white hover:shadow-md"
                >
                  <div>
                    <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#F05232]">
                      {reg.badge}
                    </span>
                    <h3 className="mt-2 text-sm font-extrabold text-slate-900 group-hover:text-[#F05232]">
                      {reg.region}
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-500">{reg.gradesCovered}</p>
                  </div>
                  <span className="mt-3 text-[11px] font-bold text-[#0EA5E9]">
                    View Syllabus →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Official Curriculum Websites */}
      <div className={accordionCardClass("official-links")}>
        <button
          type="button"
          aria-expanded={openAccordion === "official-links"}
          onClick={() => onToggleAccordion("official-links")}
          className="flex w-full items-center justify-between px-6 py-4 text-left"
        >
          <span className="text-base font-extrabold text-slate-900">
            2. Links to the official curriculum websites
          </span>
          <ChevronDown
            className={cn(
              "h-5 w-5 text-slate-500 transition-transform",
              openAccordion === "official-links" ? "rotate-180 text-[#F05232]" : ""
            )}
          />
        </button>

        {openAccordion === "official-links" && (
          <div className="border-t border-slate-100 px-6 pb-6 pt-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {hubContent.officialLinks.map((linkItem) => (
                <button
                  key={linkItem.label}
                  type="button"
                  onClick={() =>
                    onExternalLinkClick(linkItem.label, linkItem.url, linkItem.region)
                  }
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-all hover:border-[#0EA5E9] hover:bg-white"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">
                      {linkItem.region}
                    </span>
                    <p className="mt-1 text-xs font-bold text-slate-900">
                      {linkItem.label}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0EA5E9]">
                    {linkItem.url}
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Reference Books/Resources */}
      <div className={accordionCardClass("reference-books")}>
        <button
          type="button"
          aria-expanded={openAccordion === "reference-books"}
          onClick={() => onToggleAccordion("reference-books")}
          className="flex w-full items-center justify-between px-6 py-4 text-left"
        >
          <span className="text-base font-extrabold text-slate-900">
            3. Reference Books / Resources
          </span>
          <ChevronDown
            className={cn(
              "h-5 w-5 text-slate-500 transition-transform",
              openAccordion === "reference-books" ? "rotate-180 text-[#F05232]" : ""
            )}
          />
        </button>

        {openAccordion === "reference-books" && (
          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 px-6 pb-6 pt-4 md:grid-cols-3">
            {hubContent.referenceBooks.map((group) => (
              <div
                key={group.subject}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#F05232]">
                  {group.subject}
                </h3>
                <div className="mt-3 space-y-2.5">
                  {group.items.map((book) => (
                    <div
                      key={book.title}
                      className="rounded-lg border border-slate-200/80 bg-white p-3"
                    >
                      <p className="text-xs font-bold text-slate-900">{book.title}</p>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                        <span>{book.level}</span>
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 font-semibold text-[#0EA5E9]">
                          {book.tag}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Document on Curriculum Relevant Test */}
      <div className={accordionCardClass("relevant-test")}>
        <button
          type="button"
          aria-expanded={openAccordion === "relevant-test"}
          onClick={() => onToggleAccordion("relevant-test")}
          className="flex w-full items-center justify-between px-6 py-4 text-left"
        >
          <span className="text-base font-extrabold text-slate-900">
            4. Document on Curriculum Relevant Test
          </span>
          <ChevronDown
            className={cn(
              "h-5 w-5 text-slate-500 transition-transform",
              openAccordion === "relevant-test" ? "rotate-180 text-[#F05232]" : ""
            )}
          />
        </button>

        {openAccordion === "relevant-test" && (
          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 px-6 pb-6 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEST_BLUEPRINT_DOCS.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onSelectTestDoc(doc)}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left hover:border-[#F05232] hover:bg-white"
              >
                <div>
                  <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    {doc.exam}
                  </span>
                  <h3 className="mt-2 text-xs font-extrabold text-slate-900">
                    {doc.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-500">{doc.duration}</p>
                </div>
                <span className="mt-3 text-[11px] font-bold text-[#0EA5E9]">
                  Open Exam Blueprint →
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
