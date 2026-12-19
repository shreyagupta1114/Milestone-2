"use client";

import { ArrowRight, Layers } from "lucide-react";
import Button from "@/components/Button";

const ACCENT_STYLES = {
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function TemplateCard({ template, onUse, isCreating = false }) {
  const { id, name, category, accent, description, pages = [] } = template;
  const badgeClass = ACCENT_STYLES[accent] || ACCENT_STYLES.indigo;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-soft transition-all hover:shadow-card hover:border-brand-200">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
          >
            {category}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Layers className="h-3.5 w-3.5" />
            {pages.length} pages
          </span>
        </div>

        <h3 className="mt-4 text-lg font-semibold text-ink">{name}</h3>
        <p className="mt-1.5 text-sm text-muted leading-relaxed">
          {description}
        </p>

        {/* Compact preview pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {pages.slice(0, 5).map((page) => (
            <span
              key={`${id}-${page.id}`}
              className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700"
            >
              {page.title}
            </span>
          ))}
          {pages.length > 5 && (
            <span className="rounded-md bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-500">
              +{pages.length - 5} more
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100">
        <Button
          onClick={() => onUse?.(template)}
          loading={isCreating}
          className="w-full"
        >
          {isCreating ? "Creating project..." : "Use template"}
          {!isCreating && <ArrowRight className="h-4 w-4" />}
        </Button>
      </div>
    </article>
  );
}
