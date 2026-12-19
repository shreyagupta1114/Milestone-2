"use client";

import { useEffect } from "react";
import {
  Circle,
  CornerUpRight,
  Diamond,
  Hexagon,
  Minus,
  MoveHorizontal,
  MoveRight,
  RectangleHorizontal,
  Square,
  Star,
  StickyNote,
  Triangle,
  Type,
  X,
} from "lucide-react";
import { SHAPE_CATALOG } from "@/lib/shapes";
import { useProject } from "@/context/ProjectContext";

const SHAPE_ICONS = {
  rectangle: RectangleHorizontal,
  square: Square,
  roundedRect: RectangleHorizontal,
  circle: Circle,
  ellipse: Circle,
  diamond: Diamond,
  triangle: Triangle,
  star: Star,
  hexagon: Hexagon,
  stickyNote: StickyNote,
  textBox: Type,
  line: Minus,
  arrow: MoveRight,
  doubleArrow: MoveHorizontal,
  curvedArrow: CornerUpRight,
};

const CATEGORIES = [
  { key: "basic", title: "Basic Shapes" },
  { key: "annotation", title: "Annotations" },
  { key: "arrow", title: "Lines & Arrows" },
];

export default function ShapePalette({ isOpen, onClose }) {
  const { activeShapeTool, selectShapeTool } = useProject();

  useEffect(() => {
    if (!isOpen) return;
    function handleKey(event) {
      if (event.key === "Escape") {
        onClose?.();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectShape = (shapeKey) => {
    selectShapeTool(shapeKey);
    onClose?.();
  };

  const handleDragStart = (event, shapeKey) => {
    event.dataTransfer.setData("application/sitesketch-shape", shapeKey);
    event.dataTransfer.effectAllowed = "copy";
  };

  const content = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-ink">Shapes &amp; Arrows</h3>
          <p className="text-[11px] text-muted">
            Click a shape then draw on canvas, or drag it in.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close shapes palette"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {CATEGORIES.map((category) => {
        const items = SHAPE_CATALOG.filter((s) => s.category === category.key);
        return (
          <div key={category.key}>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {category.title}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {items.map((item) => {
                const Icon = SHAPE_ICONS[item.key] || Square;
                const active = activeShapeTool === item.key;
                const iconClass =
                  item.key === "ellipse"
                    ? "h-5 w-6 scale-x-125"
                    : item.key === "roundedRect"
                      ? "h-5 w-5 rounded"
                      : "h-5 w-5";

                return (
                  <button
                    key={item.key}
                    type="button"
                    draggable
                    onDragStart={(e) => handleDragStart(e, item.key)}
                    onClick={() => handleSelectShape(item.key)}
                    title={`Add ${item.label} (click to draw or drag onto canvas)`}
                    aria-label={`Add ${item.label}`}
                    aria-pressed={active}
                    className={`flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-[11px] font-medium transition-all ${
                      active
                        ? "border-brand-600 bg-brand-50 text-brand-700 ring-2 ring-brand-500/20"
                        : "border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className={iconClass} />
                    <span className="truncate max-w-full leading-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-30 md:bg-transparent bg-slate-900/35"
        onClick={onClose}
      />

      {/* Desktop popover */}
      <div
        role="dialog"
        aria-label="Shapes palette"
        className="hidden md:block absolute right-0 mt-1.5 z-40 w-[320px] max-h-[75vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
      >
        {content}
      </div>

      {/* Mobile bottom sheet */}
      <div
        role="dialog"
        aria-label="Shapes palette"
        className="md:hidden fixed inset-x-0 bottom-0 z-50 max-h-[78vh] overflow-y-auto rounded-t-2xl border-t border-slate-200 bg-white p-4 shadow-2xl"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300" />
        {content}
      </div>
    </>
  );
}
