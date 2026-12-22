import React from "react";
import Link from "next/link";
import { BRAND_CONFIG } from "@/lib/brand";
import { HubSectionView } from "./HubNavbar";

interface HubFooterProps {
  onSelectSection: (section: HubSectionView) => void;
  onOpenFeedback: () => void;
  onStudentPortalClick: () => void;
}

export function HubFooter({
  onSelectSection,
  onOpenFeedback,
  onStudentPortalClick,
}: HubFooterProps) {
  return (
    <footer className="bg-[#1E1F22] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Support Numbers
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                Parent Helpdesk:{" "}
                <span className="font-semibold text-white tabular-nums">
                  {BRAND_CONFIG.support.parentHelpdesk}
                </span>
              </li>
              <li>
                Educator Support:{" "}
                <span className="font-semibold text-white tabular-nums">
                  {BRAND_CONFIG.support.phone}
                </span>
              </li>
              <li>
                WhatsApp Desk:{" "}
                <span className="font-semibold text-white tabular-nums">
                  {BRAND_CONFIG.support.whatsapp}
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Important Links
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectSection("policies")}
                  className="hover:text-white"
                >
                  Educator Conduct &amp; Policies
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectSection("faq")}
                  className="hover:text-white"
                >
                  Academic FAQs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenFeedback}
                  className="hover:text-white"
                >
                  Submit Content Feedback
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Contact Us
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                Email:{" "}
                <a
                  href={`mailto:${BRAND_CONFIG.support.email}`}
                  className="text-[#EE4D62] hover:underline"
                >
                  {BRAND_CONFIG.support.email}
                </a>
              </li>
              <li>Global Academic HQ · {BRAND_CONFIG.domain}</li>
              <li>24/7 Live Operations Desk</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Various Portals
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={onStudentPortalClick}
                  className="hover:text-white"
                >
                  Student Portal
                </button>
              </li>
              <li>
                <Link href="/lectures" className="font-semibold text-white hover:underline">
                  Teacher Portal - TMS
                </Link>
              </li>
              <li>
                <Link href="/tutor-connect" className="hover:text-white">
                  Whiteboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <span>{BRAND_CONFIG.copyright}</span>
          <span className="tabular-nums">Last Updated: {BRAND_CONFIG.lastUpdated}</span>
        </div>
      </div>
    </footer>
  );
}
