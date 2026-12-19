"use client";

import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  Copy,
  Trash2,
} from "lucide-react";
import { useProject } from "@/context/ProjectContext";

const ALIGN_ACTIONS = [
  { key: "left", label: "Align left", icon: AlignStartVertical },
  { key: "center", label: "Align center horizontally", icon: AlignCenterVertical },
  { key: "right", label: "Align right", icon: AlignEndVertical },
  { key: "top", label: "Align top", icon: AlignStartHorizontal },
  { key: "middle", label: "Align middle vertically", icon: AlignCenterHorizontal },
  { key: "bottom", label: "Align bottom", icon: AlignEndHorizontal },
];

export default function AlignToolbar() {
  const {
    selectedNodes,
    alignSelectedNodes,
    duplicateSelectedNodes,
    deleteSelectedNodes,
    drawMode,
  } = useProject();

  if (selectedNodes.length < 2 || drawMode) return null;

  return (
    <div
      className="export-exclude absolute top-3 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100%-1.5rem)]"
      role="toolbar"
      aria-label="Multi-select alignment tools"
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white/95 px-3 py-2 shadow-card backdrop-blur-sm">
        <span className="px-1.5 text-xs font-semibold text-ink whitespace-nowrap">
          {selectedNodes.length} selected
        </span>

        <div className="h-5 w-px bg-slate-200" aria-hidden="true" />

        <div className="flex items-center gap-1">
          {ALIGN_ACTIONS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => alignSelectedNodes(key)}
              title={label}
              aria-label={label}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-brand-50 hover:border-brand-300 hover:text-brand-700 transition-colors"
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>

        <div className="h-5 w-px bg-slate-200" aria-hidden="true" />

        <button
          type="button"
          onClick={() => duplicateSelectedNodes()}
          title="Duplicate selected (Ctrl+D)"
          aria-label="Duplicate selected items"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        >
          <Copy className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={deleteSelectedNodes}
          title="Delete selected (Delete / Backspace)"
          aria-label="Delete selected items"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
