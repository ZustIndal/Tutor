import React from "react";
import { ChevronRight } from "lucide-react";

interface PageHeaderProps {
  section?: string;
  eyebrow?: string;
  eyebrowColorClass?: string;
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({
  section,
  eyebrow,
  eyebrowColorClass = "text-[#EE4D62]",
  title,
  subtitle,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {section ? (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-slate-500"
          >
            <span>{section}</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-slate-900">{title}</span>
          </nav>
        ) : eyebrow ? (
          <p className={`text-xs font-bold uppercase tracking-wider ${eyebrowColorClass}`}>
            {eyebrow}
          </p>
        ) : null}
        <h1 className="fluid-h1 mt-1 font-extrabold text-slate-900">{title}</h1>
        {subtitle && <div className="mt-0.5 text-xs text-slate-500">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
