import React from "react";
import { HelpCircle, Newspaper, ShieldCheck } from "lucide-react";
import { HUB_BLOG_POSTS, HUB_FAQS, HUB_POLICIES } from "@/data";
import { HubSectionView } from "./HubNavbar";

interface HubStaticSectionsProps {
  activeNav: HubSectionView;
  onBackHome: () => void;
}

export function HubStaticSections({ activeNav, onBackHome }: HubStaticSectionsProps) {
  if (activeNav === "policies") {
    return (
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-[#1A84E6]" />
            Educator Academic &amp; Delivery Policies
          </h2>
          <button
            type="button"
            onClick={onBackHome}
            className="text-xs font-bold text-[#1A84E6] hover:underline"
          >
            ← Back to Hub Home
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {HUB_POLICIES.map((pol) => (
            <div
              key={pol.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <h3 className="text-sm font-bold text-slate-900">{pol.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{pol.detail}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (activeNav === "faq") {
    return (
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <HelpCircle className="h-5 w-5 text-[#0D94B0]" />
            Frequently Asked Questions
          </h2>
          <button
            type="button"
            onClick={onBackHome}
            className="text-xs font-bold text-[#1A84E6] hover:underline"
          >
            ← Back to Hub Home
          </button>
        </div>
        <div className="space-y-3">
          {HUB_FAQS.map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <h3 className="text-sm font-bold text-slate-900">{item.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (activeNav === "blog") {
    return (
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Newspaper className="h-5 w-5 text-[#EE4D62]" />
            MentorArc Pedagogy Blog
          </h2>
          <button
            type="button"
            onClick={onBackHome}
            className="text-xs font-bold text-[#1A84E6] hover:underline"
          >
            ← Back to Hub Home
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {HUB_BLOG_POSTS.map((post) => (
            <article
              key={post.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#EE4D62]">
                {post.readTime} · {post.author}
              </span>
              <h3 className="mt-2 text-base font-extrabold text-slate-900">
                {post.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {post.excerpt}
              </p>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return null;
}
