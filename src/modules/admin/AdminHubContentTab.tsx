"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ExternalLink,
  HelpCircle,
  Megaphone,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  getDefaultHubContent,
  HubContentState,
  loadHubContent,
  resetHubContent,
  saveHubContent,
  subscribeHubContent,
} from "@/modules/hub/hub-content-store";
import { cn } from "@/lib/utils";

type HubCmsTab = "announcements" | "links" | "books" | "faqs";

export function AdminHubContentTab() {
  const [content, setContent] = useState<HubContentState>(getDefaultHubContent);
  const [tab, setTab] = useState<HubCmsTab>("announcements");

  // Form states
  const [annTag, setAnnTag] = useState("Academic Update");
  const [annTitle, setAnnTitle] = useState("");
  const [annSummary, setAnnSummary] = useState("");

  const [linkLabel, setLinkLabel] = useState("");
  const [linkRegion, setLinkRegion] = useState("Global");
  const [linkUrl, setLinkUrl] = useState("");

  const [bookSubject, setBookSubject] = useState("Mathematics & Calculus");
  const [bookTitle, setBookTitle] = useState("");
  const [bookLevel, setBookLevel] = useState("");
  const [bookTag, setBookTag] = useState("Core Reference");

  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");

  useEffect(() => {
    const sync = () => setContent(loadHubContent());
    sync();
    return subscribeHubContent(sync);
  }, []);

  const commit = (next: HubContentState) => {
    setContent(next);
    saveHubContent(next);
  };

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annSummary.trim()) return;
    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    commit({
      ...content,
      announcements: [
        {
          id: `ann-${Date.now()}`,
          tag: annTag.trim() || "Update",
          title: annTitle.trim(),
          date: today,
          summary: annSummary.trim(),
        },
        ...content.announcements,
      ],
    });
    setAnnTitle("");
    setAnnSummary("");
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkLabel.trim() || !linkUrl.trim()) return;
    commit({
      ...content,
      officialLinks: [
        {
          label: linkLabel.trim(),
          region: linkRegion.trim() || "Global",
          url: linkUrl.trim().replace(/^https?:\/\//i, ""),
        },
        ...content.officialLinks,
      ],
    });
    setLinkLabel("");
    setLinkUrl("");
  };

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookSubject.trim() || !bookTitle.trim()) return;
    const cleanSubject = bookSubject.trim();
    const newItem = {
      title: bookTitle.trim(),
      level: bookLevel.trim() || "All Grades",
      tag: bookTag.trim() || "Reference",
    };
    const exists = content.referenceBooks.some(
      (g) => g.subject.toLowerCase() === cleanSubject.toLowerCase()
    );
    const referenceBooks = exists
      ? content.referenceBooks.map((g) =>
          g.subject.toLowerCase() === cleanSubject.toLowerCase()
            ? { ...g, items: [newItem, ...g.items] }
            : g
        )
      : [{ subject: cleanSubject, items: [newItem] }, ...content.referenceBooks];
    commit({ ...content, referenceBooks });
    setBookTitle("");
    setBookLevel("");
  };

  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQ.trim() || !faqA.trim()) return;
    commit({
      ...content,
      faqs: [{ q: faqQ.trim(), a: faqA.trim() }, ...content.faqs],
    });
    setFaqQ("");
    setFaqA("");
  };

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-extrabold text-[#141226]">
            Resource Hub Content Manager
          </h2>
          <p className="text-xs text-slate-500">
            Add or remove Announcements, Official Links, Reference Books, and
            FAQs — updates appear live on{" "}
            <strong className="text-slate-700">/hub</strong> immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/hub"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Open /hub
          </Link>
          <button
            type="button"
            onClick={() => setContent(resetHubContent())}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            {
              id: "announcements",
              label: `Announcements (${content.announcements.length})`,
              icon: Megaphone,
            },
            {
              id: "links",
              label: `Official Links (${content.officialLinks.length})`,
              icon: ExternalLink,
            },
            {
              id: "books",
              label: `Reference Books (${content.referenceBooks.reduce(
                (s, g) => s + g.items.length,
                0
              )})`,
              icon: BookOpen,
            },
            {
              id: "faqs",
              label: `FAQs (${content.faqs.length})`,
              icon: HelpCircle,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors",
                active
                  ? "bg-[#141226] text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ANNOUNCEMENTS */}
      {tab === "announcements" && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddAnnouncement}
            className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4"
          >
            <input
              type="text"
              value={annTag}
              onChange={(e) => setAnnTag(e.target.value)}
              placeholder="Tag (e.g. Urgent)"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
            />
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title *"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5] sm:col-span-2"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4F46E5] px-3 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              <Plus className="h-3.5 w-3.5" />
              Publish
            </button>
            <textarea
              rows={2}
              value={annSummary}
              onChange={(e) => setAnnSummary(e.target.value)}
              placeholder="Short summary *"
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-[#4F46E5] sm:col-span-4"
            />
          </form>

          <div className="space-y-2">
            {content.announcements.map((ann) => (
              <div
                key={ann.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs"
              >
                <div className="min-w-0">
                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#F05232]">
                    {ann.tag}
                  </span>
                  <span className="ml-2 text-[11px] text-slate-400">
                    {ann.date}
                  </span>
                  <p className="mt-1 font-bold text-slate-900">{ann.title}</p>
                  <p className="mt-0.5 text-slate-600">{ann.summary}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete announcement ${ann.title}`}
                  onClick={() =>
                    commit({
                      ...content,
                      announcements: content.announcements.filter(
                        (a) => a.id !== ann.id
                      ),
                    })
                  }
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#F05232]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OFFICIAL LINKS */}
      {tab === "links" && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddLink}
            className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4"
          >
            <input
              type="text"
              value={linkLabel}
              onChange={(e) => setLinkLabel(e.target.value)}
              placeholder="Board / Site Name *"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
            />
            <input
              type="text"
              value={linkRegion}
              onChange={(e) => setLinkRegion(e.target.value)}
              placeholder="Region (e.g. India / USA)"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
            />
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="URL (e.g. cbseacademic.nic.in) *"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4F46E5] px-3 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Link
            </button>
          </form>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {content.officialLinks.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white p-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">
                    {item.label}{" "}
                    <span className="font-medium text-slate-400">
                      · {item.region}
                    </span>
                  </p>
                  <p className="truncate text-[11px] text-[#0EA5E9]">
                    {item.url}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete link ${item.label}`}
                  onClick={() =>
                    commit({
                      ...content,
                      officialLinks: content.officialLinks.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#F05232]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REFERENCE BOOKS */}
      {tab === "books" && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddBook}
            className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-5"
          >
            <input
              type="text"
              value={bookSubject}
              onChange={(e) => setBookSubject(e.target.value)}
              placeholder="Subject group *"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
            />
            <input
              type="text"
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="Book title *"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
            />
            <input
              type="text"
              value={bookLevel}
              onChange={(e) => setBookLevel(e.target.value)}
              placeholder="Level (e.g. Grade 11–12)"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
            />
            <input
              type="text"
              value={bookTag}
              onChange={(e) => setBookTag(e.target.value)}
              placeholder="Tag"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4F46E5] px-3 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Book
            </button>
          </form>

          <div className="space-y-3">
            {content.referenceBooks.map((group) => (
              <div
                key={group.subject}
                className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5"
              >
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#F05232]">
                  {group.subject}
                </h3>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {group.items.map((book, bIdx) => (
                    <div
                      key={`${book.title}-${bIdx}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">
                          {book.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {book.level} · {book.tag}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete book ${book.title}`}
                        onClick={() =>
                          commit({
                            ...content,
                            referenceBooks: content.referenceBooks
                              .map((g) =>
                                g.subject === group.subject
                                  ? {
                                      ...g,
                                      items: g.items.filter(
                                        (_, i) => i !== bIdx
                                      ),
                                    }
                                  : g
                              )
                              .filter((g) => g.items.length > 0),
                          })
                        }
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#F05232]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQS */}
      {tab === "faqs" && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddFaq}
            className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4"
          >
            <input
              type="text"
              value={faqQ}
              onChange={(e) => setFaqQ(e.target.value)}
              placeholder="Question *"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5] sm:col-span-3"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4F46E5] px-3 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add FAQ
            </button>
            <textarea
              rows={2}
              value={faqA}
              onChange={(e) => setFaqA(e.target.value)}
              placeholder="Answer *"
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-[#4F46E5] sm:col-span-4"
            />
          </form>

          <div className="space-y-2">
            {content.faqs.map((faq, idx) => (
              <div
                key={`${faq.q}-${idx}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">{faq.q}</p>
                  <p className="mt-1 text-slate-600">{faq.a}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete FAQ ${faq.q}`}
                  onClick={() =>
                    commit({
                      ...content,
                      faqs: content.faqs.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#F05232]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
