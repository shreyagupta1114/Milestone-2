"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Download,
  Eraser,
  Grid3x3,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  PenTool,
  Plus,
  Redo2,
  Shapes,
  Sparkles,
  Spline,
  Trash2,
  Undo2,
} from "lucide-react";
import { useProject } from "@/context/ProjectContext";
import Button from "@/components/Button";
import ShapePalette from "@/components/ShapePalette";
import { EDGE_TYPE_OPTIONS } from "@/lib/layout";

const PEN_COLORS = [
  { value: "#0f172a", label: "Black" },
  { value: "#4f46e5", label: "Indigo" },
  { value: "#e11d48", label: "Rose" },
  { value: "#10b981", label: "Emerald" },
  { value: "#f59e0b", label: "Amber" },
];

const STROKE_WIDTHS = [
  { value: 2, label: "Thin" },
  { value: 4, label: "Medium" },
  { value: 7, label: "Thick" },
  { value: 11, label: "Bold" },
];

export default function Toolbar({
  onOpenAiGenerate,
  onExportJson,
  onExportPng,
  isExportingPng = false,
}) {
  const {
    project,
    edges,
    drawings,
    saveStatus,
    saveError,
    saveNow,
    addPage,
    requestFitView,
    defaultEdgeType,
    setDefaultEdgeType,
    applyEdgeTypeToAll,
    activeShapeTool,
    snapToGrid,
    toggleSnapToGrid,
    drawMode,
    toggleDrawMode,
    drawTool,
    setDrawTool,
    penColor,
    setPenColor,
    strokeWidth,
    setStrokeWidth,
    undoDrawing,
    redoDrawing,
    clearDrawings,
    canUndo,
    canRedo,
  } = useProject();

  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [lineMenuOpen, setLineMenuOpen] = useState(false);
  const [shapesMenuOpen, setShapesMenuOpen] = useState(false);

  const handleAddRootPage = () => {
    if (drawMode) toggleDrawMode();
    addPage({ title: "New Page", status: "planned" });
  };

  return (
    <header className="relative z-30 border-b border-slate-200 bg-white">
      {/* Primary toolbar row */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2">
        {/* Left: back + title + save status */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/dashboard"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-ink transition-colors"
            title="Back to Dashboard"
            aria-label="Back to Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="min-w-0">
            <h1 className="truncate text-sm sm:text-base font-semibold text-ink max-w-[140px] sm:max-w-[240px]">
              {project?.name || "Untitled Project"}
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] font-medium">
              {saveStatus === "saving" && (
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Saving...
                </span>
              )}
              {saveStatus === "saved" && (
                <span className="inline-flex items-center gap-1 text-emerald-600">
                  <Check className="h-3 w-3" />
                  Saved
                </span>
              )}
              {saveStatus === "error" && (
                <button
                  type="button"
                  onClick={saveNow}
                  title={saveError || "Retry save"}
                  className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                >
                  <AlertCircle className="h-3 w-3" />
                  Save failed — retry
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: action buttons (all >= 40px tall for touch usability) */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleAddRootPage}
            className="min-h-[40px]"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add page</span>
          </Button>

          {/* Shapes palette trigger */}
          <div className="relative">
            <Button
              variant={activeShapeTool || shapesMenuOpen ? "primary" : "secondary"}
              size="sm"
              onClick={() => {
                setShapesMenuOpen((prev) => !prev);
                setLineMenuOpen(false);
                setExportMenuOpen(false);
              }}
              aria-expanded={shapesMenuOpen}
              aria-haspopup="dialog"
              title="Insert diagram shapes, notes & arrows"
              className="min-h-[40px]"
            >
              <Shapes className="h-4 w-4" />
              <span className="hidden sm:inline">Shapes</span>
            </Button>
            <ShapePalette
              isOpen={shapesMenuOpen}
              onClose={() => setShapesMenuOpen(false)}
            />
          </div>

          {/* Line style selector */}
          <div className="relative">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setLineMenuOpen((prev) => !prev);
                setShapesMenuOpen(false);
                setExportMenuOpen(false);
              }}
              aria-expanded={lineMenuOpen}
              title="Choose connection line style"
              className="min-h-[40px]"
            >
              <Spline className="h-4 w-4 text-brand-600" />
              <span className="hidden lg:inline">
                {EDGE_TYPE_OPTIONS.find((o) => o.value === defaultEdgeType)
                  ?.label || "Line"}
              </span>
            </Button>

            {lineMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setLineMenuOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 z-20 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                  <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    New line style
                  </p>
                  <div className="space-y-1">
                    {EDGE_TYPE_OPTIONS.map((option) => {
                      const active = defaultEdgeType === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setDefaultEdgeType(option.value)}
                          className={`flex min-h-[40px] w-full items-center justify-between rounded-lg px-2.5 text-left text-xs font-medium transition-colors ${
                            active
                              ? "bg-brand-50 text-brand-700"
                              : "text-ink hover:bg-slate-100"
                          }`}
                        >
                          <span>{option.label}</span>
                          {active && <Check className="h-3.5 w-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={edges.length === 0}
                      onClick={() => {
                        applyEdgeTypeToAll(defaultEdgeType);
                        setLineMenuOpen(false);
                      }}
                      className="flex min-h-[40px] w-full items-center justify-center rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Apply to all ({edges.length})
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Snap to 15px grid toggle */}
          <Button
            variant={snapToGrid ? "primary" : "secondary"}
            size="sm"
            onClick={toggleSnapToGrid}
            aria-pressed={snapToGrid}
            title="Toggle snap to 15px grid"
            aria-label="Toggle snap to grid"
            className="min-h-[40px]"
          >
            <Grid3x3 className="h-4 w-4" />
            <span className="hidden xl:inline">Grid</span>
          </Button>

          {/* Draw mode toggle */}
          <Button
            variant={drawMode ? "primary" : "secondary"}
            size="sm"
            onClick={toggleDrawMode}
            aria-pressed={drawMode}
            title="Toggle freehand drawing mode (D)"
            className={`min-h-[40px] ${
              drawMode ? "ring-2 ring-brand-500/30" : ""
            }`}
          >
            <PenTool className="h-4 w-4" />
            <span>{drawMode ? "Drawing" : "Draw"}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={requestFitView}
            title="Fit sitemap to screen"
            aria-label="Fit sitemap to screen"
            className="min-h-[40px]"
          >
            <Maximize2 className="h-4 w-4" />
            <span className="hidden xl:inline">Fit</span>
          </Button>

          <Button
            variant="ai"
            size="sm"
            onClick={onOpenAiGenerate}
            className="min-h-[40px]"
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">AI Generate</span>
          </Button>

          {/* Export dropdown */}
          <div className="relative">
            <Button
              variant="secondary"
              size="sm"
              loading={isExportingPng}
              onClick={() => {
                setExportMenuOpen((prev) => !prev);
                setLineMenuOpen(false);
              }}
              className="min-h-[40px]"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>

            {exportMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setExportMenuOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 z-20 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onExportJson?.();
                    }}
                    className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-medium text-ink hover:bg-slate-100"
                  >
                    <Download className="h-3.5 w-3.5 text-brand-600" />
                    Download JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onExportPng?.();
                    }}
                    className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-medium text-ink hover:bg-slate-100"
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-emerald-600" />
                    Download PNG
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Contextual freehand drawing controls bar */}
      {drawMode && (
        <div
          className="flex items-center gap-2 overflow-x-auto border-t border-brand-100 bg-brand-50/70 px-3 sm:px-5 py-2"
          role="toolbar"
          aria-label="Freehand drawing tools"
        >
          {/* Pen / Eraser */}
          <div className="flex items-center gap-1 rounded-xl bg-white p-1 border border-brand-200 shrink-0">
            <button
              type="button"
              onClick={() => setDrawTool("pen")}
              aria-pressed={drawTool === "pen"}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                drawTool === "pen"
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
              Pen
            </button>
            <button
              type="button"
              onClick={() => setDrawTool("eraser")}
              aria-pressed={drawTool === "eraser"}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                drawTool === "eraser"
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              Eraser
            </button>
          </div>

          <div className="h-6 w-px bg-brand-200 shrink-0" aria-hidden="true" />

          {/* Pen colors */}
          <div
            className={`flex items-center gap-1.5 shrink-0 ${
              drawTool === "eraser" ? "opacity-40 pointer-events-none" : ""
            }`}
            role="group"
            aria-label="Pen color"
          >
            {PEN_COLORS.map((swatch) => {
              const active = penColor.toLowerCase() === swatch.value.toLowerCase();
              return (
                <button
                  key={swatch.value}
                  type="button"
                  title={swatch.label}
                  aria-label={`Pen color ${swatch.label}`}
                  aria-pressed={active}
                  onClick={() => {
                    setDrawTool("pen");
                    setPenColor(swatch.value);
                  }}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border transition-transform ${
                    active
                      ? "border-slate-900 bg-white ring-2 ring-brand-500/30"
                      : "border-transparent hover:bg-white/70"
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-full border border-black/15"
                    style={{ backgroundColor: swatch.value }}
                  />
                </button>
              );
            })}
          </div>

          <div className="h-6 w-px bg-brand-200 shrink-0" aria-hidden="true" />

          {/* Stroke widths */}
          <div
            className={`flex items-center gap-1 shrink-0 ${
              drawTool === "eraser" ? "opacity-40 pointer-events-none" : ""
            }`}
            role="group"
            aria-label="Stroke width"
          >
            {STROKE_WIDTHS.map((option) => {
              const active = strokeWidth === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  title={`${option.label} (${option.value}px)`}
                  aria-label={`Stroke width ${option.label}`}
                  aria-pressed={active}
                  onClick={() => {
                    setDrawTool("pen");
                    setStrokeWidth(option.value);
                  }}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                    active
                      ? "border-brand-600 bg-white text-brand-700"
                      : "border-transparent bg-white/50 text-slate-600 hover:bg-white"
                  }`}
                >
                  <span
                    className="rounded-full bg-current"
                    style={{
                      width: `${Math.min(option.value + 4, 16)}px`,
                      height: `${Math.min(option.value + 4, 16)}px`,
                    }}
                  />
                </button>
              );
            })}
          </div>

          <div className="h-6 w-px bg-brand-200 shrink-0" aria-hidden="true" />

          {/* Undo / Redo / Clear / Done */}
          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            <Button
              variant="secondary"
              size="sm"
              disabled={!canUndo}
              onClick={undoDrawing}
              title="Undo drawing (Ctrl+Z)"
              aria-label="Undo drawing"
              className="min-h-[40px]"
            >
              <Undo2 className="h-4 w-4" />
              <span className="hidden md:inline">Undo</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!canRedo}
              onClick={redoDrawing}
              title="Redo drawing (Ctrl+Y)"
              aria-label="Redo drawing"
              className="min-h-[40px]"
            >
              <Redo2 className="h-4 w-4" />
              <span className="hidden md:inline">Redo</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={drawings.length === 0}
              onClick={clearDrawings}
              title="Clear all drawings"
              className="min-h-[40px] text-rose-600 hover:text-rose-700"
            >
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Clear drawings</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={toggleDrawMode}
              className="min-h-[40px]"
            >
              Done
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
