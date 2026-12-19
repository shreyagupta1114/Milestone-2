"use client";

import Link from "next/link";
import { ArrowUpRight, Calendar, FileStack, Pencil, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/validation";

export default function ProjectCard({ project, onRename, onDelete }) {
  const { id, name, nodes = [], edges = [], created_at } = project;
  const pageNodes = Array.isArray(nodes)
    ? nodes.filter((n) => !n?.type || n.type === "pageNode")
    : [];
  const pageCount = pageNodes.length;
  const edgeCount = Array.isArray(edges) ? edges.length : 0;
  const builtCount = pageNodes.filter((n) => n?.data?.status === "built").length;
  const progressPct =
    pageCount > 0 ? Math.round((builtCount / pageCount) * 100) : 0;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition-all hover:shadow-card hover:border-brand-200">
      <div>
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/project/${id}`}
            className="flex-1 min-w-0 focus:outline-none"
          >
            <h3 className="truncate text-base font-semibold text-ink group-hover:text-brand-700 transition-colors">
              {name}
            </h3>
          </Link>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onRename?.(project)}
              title="Rename project"
              aria-label={`Rename ${name}`}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink transition-colors"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(project)}
              title="Delete project"
              aria-label={`Delete ${name}`}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mini stats */}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
            <FileStack className="h-3.5 w-3.5 text-brand-600" />
            {pageCount} {pageCount === 1 ? "page" : "pages"}
          </span>
          <span className="text-slate-500">
            {edgeCount} {edgeCount === 1 ? "link" : "links"}
          </span>
        </div>

        {/* Built progress bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 mb-1.5">
            <span>Build progress</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <Calendar className="h-3.5 w-3.5" />
          {formatDate(created_at)}
        </span>

        <Link
          href={`/project/${id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          Open Editor
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
