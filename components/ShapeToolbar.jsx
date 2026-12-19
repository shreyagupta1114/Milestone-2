"use client";

import {
  BringToFront,
  Copy,
  Link2,
  RotateCcw,
  RotateCw,
  SendToBack,
  Trash2,
  X,
} from "lucide-react";
import { useProject } from "@/context/ProjectContext";
import {
  SHAPE_PRESET_COLORS,
  STROKE_PRESET_COLORS,
  STROKE_STYLE_OPTIONS,
  getShapeDefinition,
  isArrowShape,
  supportsCornerRadius,
} from "@/lib/shapes";

export default function ShapeToolbar() {
  const {
    selectedShapeNode,
    setSelectedNodeId,
    updateShape,
    bringToFront,
    sendToBack,
    duplicateSelectedNodes,
    deleteSelectedNodes,
    drawMode,
    nodes,
    onNodesChange,
  } = useProject();

  if (!selectedShapeNode || drawMode) return null;

  const { id, data = {} } = selectedShapeNode;
  const shapeKey = data.shape || "rectangle";
  const def = getShapeDefinition(shapeKey);

  const fill = data.fill ?? def.defaults.fill;
  const stroke = data.stroke ?? def.defaults.stroke;
  const strokeWidth = Number(data.strokeWidth ?? def.defaults.strokeWidth);
  const strokeStyle = data.strokeStyle || def.defaults.strokeStyle;
  const opacity = Number(data.opacity ?? def.defaults.opacity);
  const cornerRadius = Number(data.cornerRadius ?? def.defaults.cornerRadius);
  const fontSize = Number(data.fontSize ?? def.defaults.fontSize);
  const textColor = data.textColor || def.defaults.textColor;
  const rotation = Number(data.rotation ?? 0);
  const showHandles = Boolean(data.showHandles);

  const arrowLike = isArrowShape(shapeKey);
  const hasRadius = supportsCornerRadius(shapeKey);

  const handleClose = () => {
    setSelectedNodeId(null);
    const changes = nodes
      .filter((n) => n.id === id && n.selected)
      .map((n) => ({ id: n.id, type: "select", selected: false }));
    if (changes.length > 0) onNodesChange(changes);
  };

  const rotateBy = (delta) => {
    const next = (rotation + delta) % 360;
    updateShape(id, { rotation: next });
  };

  return (
    <div
      className="export-exclude absolute top-3 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100%-1.5rem)]"
      role="toolbar"
      aria-label="Shape format options"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 rounded-2xl border border-slate-200 bg-white/95 px-3 py-2 shadow-card backdrop-blur-sm text-xs">
        <span className="font-semibold text-ink px-1">{def.label}</span>

        <div className="hidden sm:block h-5 w-px bg-slate-200" aria-hidden="true" />

        {/* Fill Color (non-arrow shapes) */}
        {!arrowLike && (
          <div className="flex items-center gap-1" title="Fill color">
            <span className="text-[10px] font-semibold uppercase text-slate-400 mr-0.5">
              Fill
            </span>
            <button
              type="button"
              onClick={() => updateShape(id, { fill: "transparent" })}
              title="No fill"
              aria-label="No fill"
              className={`h-6 w-6 rounded-full border text-[9px] font-bold ${
                fill === "transparent"
                  ? "border-brand-600 ring-2 ring-brand-500/30 bg-white text-rose-500"
                  : "border-slate-300 bg-white text-slate-400"
              }`}
            >
              /
            </button>
            {SHAPE_PRESET_COLORS.map((c) => (
              <button
                key={`fill-${c.value}`}
                type="button"
                title={`Fill ${c.label}`}
                aria-label={`Fill color ${c.label}`}
                onClick={() => updateShape(id, { fill: c.value })}
                className={`h-6 w-6 rounded-full border transition-transform ${
                  fill.toLowerCase() === c.value.toLowerCase()
                    ? "border-slate-900 ring-2 ring-brand-500/30 scale-110"
                    : "border-black/15"
                }`}
                style={{ backgroundColor: c.value }}
              />
            ))}
            <input
              type="color"
              aria-label="Custom fill color"
              title="Custom fill color"
              value={fill && fill.startsWith("#") ? fill : "#eef2ff"}
              onChange={(e) => updateShape(id, { fill: e.target.value })}
              className="h-6 w-6 cursor-pointer rounded border border-slate-200 bg-transparent p-0"
            />
          </div>
        )}

        {/* Stroke Color */}
        <div className="flex items-center gap-1" title="Stroke color">
          <span className="text-[10px] font-semibold uppercase text-slate-400 mr-0.5">
            Line
          </span>
          {!arrowLike && (
            <button
              type="button"
              onClick={() => updateShape(id, { stroke: "transparent" })}
              title="No stroke"
              aria-label="No stroke"
              className={`h-6 w-6 rounded-full border text-[9px] font-bold ${
                stroke === "transparent"
                  ? "border-brand-600 ring-2 ring-brand-500/30 bg-white text-rose-500"
                  : "border-slate-300 bg-white text-slate-400"
              }`}
            >
              /
            </button>
          )}
          {STROKE_PRESET_COLORS.map((c) => (
            <button
              key={`stroke-${c.value}`}
              type="button"
              title={`Stroke ${c.label}`}
              aria-label={`Stroke color ${c.label}`}
              onClick={() => updateShape(id, { stroke: c.value })}
              className={`h-6 w-6 rounded-full border transition-transform ${
                stroke.toLowerCase() === c.value.toLowerCase()
                  ? "border-slate-900 ring-2 ring-brand-500/30 scale-110"
                  : "border-black/15"
              }`}
              style={{ backgroundColor: c.value }}
            />
          ))}
          <input
            type="color"
            aria-label="Custom stroke color"
            title="Custom stroke color"
            value={stroke && stroke.startsWith("#") ? stroke : "#4f46e5"}
            onChange={(e) => updateShape(id, { stroke: e.target.value })}
            className="h-6 w-6 cursor-pointer rounded border border-slate-200 bg-transparent p-0"
          />
        </div>

        {/* Stroke width & style */}
        <div className="flex items-center gap-1.5">
          <select
            aria-label="Stroke width"
            title="Stroke width"
            value={strokeWidth}
            onChange={(e) =>
              updateShape(id, { strokeWidth: Number(e.target.value) })
            }
            className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-1.5 text-xs font-medium text-ink focus:border-brand-500 focus:outline-none"
          >
            {[1, 2, 3, 4, 6, 8].map((w) => (
              <option key={w} value={w}>
                {w}px
              </option>
            ))}
          </select>

          <select
            aria-label="Stroke style"
            title="Stroke style"
            value={strokeStyle}
            onChange={(e) => updateShape(id, { strokeStyle: e.target.value })}
            className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-1.5 text-xs font-medium text-ink focus:border-brand-500 focus:outline-none"
          >
            {STROKE_STYLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Opacity */}
        <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-slate-400">
          Opacity
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={opacity}
            aria-label="Shape opacity"
            onChange={(e) =>
              updateShape(id, { opacity: Number(e.target.value) })
            }
            className="w-16 accent-brand-600"
          />
          <span className="w-8 text-right text-[11px] font-medium text-slate-600">
            {Math.round(opacity * 100)}%
          </span>
        </label>

        {/* Corner Radius */}
        {hasRadius && (
          <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-slate-400">
            Radius
            <input
              type="range"
              min="0"
              max="40"
              step="2"
              value={cornerRadius}
              aria-label="Corner radius"
              onChange={(e) =>
                updateShape(id, { cornerRadius: Number(e.target.value) })
              }
              className="w-14 accent-brand-600"
            />
          </label>
        )}

        {/* Text color & size */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase text-slate-400">
            Text
          </span>
          <input
            type="color"
            aria-label="Text color"
            title="Text color"
            value={textColor && textColor.startsWith("#") ? textColor : "#0f172a"}
            onChange={(e) => updateShape(id, { textColor: e.target.value })}
            className="h-6 w-6 cursor-pointer rounded border border-slate-200 bg-transparent p-0"
          />
          <select
            aria-label="Font size"
            title="Font size"
            value={fontSize}
            onChange={(e) =>
              updateShape(id, { fontSize: Number(e.target.value) })
            }
            className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-1.5 text-xs font-medium text-ink focus:border-brand-500 focus:outline-none"
          >
            {[11, 12, 13, 14, 16, 18, 22, 28, 36].map((sz) => (
              <option key={sz} value={sz}>
                {sz}px
              </option>
            ))}
          </select>
        </div>

        {/* Rotation buttons (-15 / reset / +15) */}
        <div className="flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => rotateBy(-15)}
            title="Rotate -15 degrees"
            aria-label="Rotate counter-clockwise 15 degrees"
            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-600 hover:bg-white hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => updateShape(id, { rotation: 0 })}
            title="Reset rotation"
            className="px-1.5 text-[11px] font-semibold text-slate-700 hover:text-brand-600"
          >
            {rotation}°
          </button>
          <button
            type="button"
            onClick={() => rotateBy(15)}
            title="Rotate +15 degrees"
            aria-label="Rotate clockwise 15 degrees"
            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-600 hover:bg-white hover:text-ink"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => updateShape(id, { showHandles: !showHandles })}
            title={
              showHandles
                ? "Hide connection dots on this shape"
                : "Show connection dots to link this shape to pages"
            }
            aria-pressed={showHandles}
            aria-label="Toggle connection handles"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
              showHandles
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => bringToFront(id)}
            title="Bring to front"
            aria-label="Bring shape to front"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <BringToFront className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => sendToBack(id)}
            title="Send to back"
            aria-label="Send shape to back"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <SendToBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => duplicateSelectedNodes(id)}
            title="Duplicate (Ctrl+D)"
            aria-label="Duplicate shape"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={deleteSelectedNodes}
            title="Delete (Backspace / Delete)"
            aria-label="Delete shape"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close format bar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
