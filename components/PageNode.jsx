"use client";

import { memo } from "react";
import { Handle, Position } from "reactflow";
import { FileText } from "lucide-react";

const STATUS_META = {
  planned: {
    label: "Planned",
    dot: "bg-slate-400",
    badge: "bg-slate-100 text-slate-700",
    bar: "bg-slate-400",
  },
  designed: {
    label: "Designed",
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-800 border border-amber-200",
    bar: "bg-amber-500",
  },
  built: {
    label: "Built",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    bar: "bg-emerald-500",
  },
};

function PageNode({ data, selected }) {
  const { title = "Untitled Page", purpose = "", notes = "", status = "planned" } =
    data || {};
  const meta = STATUS_META[status] || STATUS_META.planned;

  return (
    <div
      className={`group relative w-[216px] rounded-xl bg-white transition-all border ${
        selected
          ? "border-brand-600 ring-2 ring-brand-500/25 shadow-lg"
          : "border-slate-200 shadow-soft hover:border-brand-300"
      }`}
    >
      {/* 4 visible connection handles (compatible with ConnectionMode.Loose) */}
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        title="Drag to connect from top"
        aria-label="Top connection handle"
      />
      <Handle
        id="left"
        type="target"
        position={Position.Left}
        title="Drag to connect from left"
        aria-label="Left connection handle"
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        title="Drag to connect from right"
        aria-label="Right connection handle"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        title="Drag to connect from bottom"
        aria-label="Bottom connection handle"
      />

      {/* Top status accent bar */}
      <div className={`h-1.5 w-full rounded-t-[11px] ${meta.bar}`} />

      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-ink leading-snug break-words line-clamp-2">
            {title || "Untitled Page"}
          </h4>
          {notes && (
            <span
              title="Contains content notes"
              className="shrink-0 rounded-md bg-slate-100 p-1 text-slate-500"
            >
              <FileText className="h-3 w-3" />
            </span>
          )}
        </div>

        {purpose ? (
          <p className="mt-1.5 text-xs text-muted line-clamp-2 leading-relaxed">
            {purpose}
          </p>
        ) : (
          <p className="mt-1.5 text-xs italic text-slate-400">
            Click to add purpose &amp; notes
          </p>
        )}

        <div className="mt-3 flex items-center justify-between">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${meta.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
            {meta.label}
          </span>
        </div>
      </div>
    </div>
  );
}

export default memo(PageNode);
