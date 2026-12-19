"use client";

import { Minus, MoreHorizontal, Trash2, X } from "lucide-react";
import { useProject } from "@/context/ProjectContext";
import { DEFAULT_EDGE_COLOR, EDGE_COLOR_OPTIONS } from "@/lib/layout";

export default function EdgeToolbar() {
  const {
    selectedEdge,
    setSelectedEdgeId,
    updateEdge,
    deleteEdge,
    drawMode,
  } = useProject();

  if (!selectedEdge || drawMode) return null;

  const label = typeof selectedEdge.label === "string" ? selectedEdge.label : "";
  const activeColor =
    selectedEdge.data?.color ||
    selectedEdge.style?.stroke ||
    DEFAULT_EDGE_COLOR;
  const isDashed = Boolean(
    selectedEdge.data?.dashed ?? selectedEdge.style?.strokeDasharray
  );

  return (
    <div
      className="export-exclude absolute top-3 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100%-1.5rem)]"
      role="toolbar"
      aria-label="Selected connection options"
    >
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/95 px-3 py-2 shadow-card backdrop-blur-sm">
        {/* (a) Text label input */}
        <input
          type="text"
          value={label}
          onChange={(e) => updateEdge(selectedEdge.id, { label: e.target.value })}
          placeholder="Add label..."
          aria-label="Connection label"
          maxLength={40}
          className="h-10 w-32 sm:w-40 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs sm:text-sm text-ink placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />

        <div className="hidden sm:block h-6 w-px bg-slate-200" aria-hidden="true" />

        {/* (b) Color swatches */}
        <div className="flex items-center gap-1.5" role="group" aria-label="Line color">
          {EDGE_COLOR_OPTIONS.map((swatch) => {
            const active =
              activeColor.toLowerCase() === swatch.value.toLowerCase();
            return (
              <button
                key={swatch.value}
                type="button"
                title={swatch.label}
                aria-label={`Line color ${swatch.label}`}
                aria-pressed={active}
                onClick={() => updateEdge(selectedEdge.id, { color: swatch.value })}
                className={`flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-full border transition-transform ${
                  active
                    ? "border-slate-900 ring-2 ring-brand-500/30 scale-105"
                    : "border-transparent hover:bg-slate-100"
                }`}
              >
                <span
                  className="h-5 w-5 rounded-full border border-black/10"
                  style={{ backgroundColor: swatch.value }}
                />
              </button>
            );
          })}
        </div>

        <div className="hidden sm:block h-6 w-px bg-slate-200" aria-hidden="true" />

        {/* (c) Dashed / Solid toggle */}
        <button
          type="button"
          onClick={() => updateEdge(selectedEdge.id, { dashed: !isDashed })}
          aria-pressed={isDashed}
          title={isDashed ? "Switch to solid line" : "Switch to dashed line"}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
            isDashed
              ? "border-brand-300 bg-brand-50 text-brand-700"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          {isDashed ? (
            <>
              <MoreHorizontal className="h-4 w-4" />
              <span>Dashed</span>
            </>
          ) : (
            <>
              <Minus className="h-4 w-4" />
              <span>Solid</span>
            </>
          )}
        </button>

        {/* (d) Delete connection */}
        <button
          type="button"
          onClick={() => deleteEdge(selectedEdge.id)}
          title="Delete line (Backspace / Delete)"
          aria-label="Delete connection line"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
          <span className="hidden sm:inline">Delete</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedEdgeId(null)}
          aria-label="Close line toolbar"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-ink transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
