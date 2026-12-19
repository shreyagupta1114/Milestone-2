"use client";

import { useRef, useState } from "react";
import { useViewport } from "reactflow";
import { useProject } from "@/context/ProjectContext";
import { getShapeDefinition } from "@/lib/shapes";

export default function ShapePlacementOverlay() {
  const { x, y, zoom } = useViewport();
  const { activeShapeTool, drawMode, addShape } = useProject();

  const overlayRef = useRef(null);
  const startRef = useRef(null);
  const [previewBox, setPreviewBox] = useState(null);

  if (!activeShapeTool || drawMode) return null;

  const def = getShapeDefinition(activeShapeTool);

  const toFlowPoint = (event) => {
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect || !zoom) return { x: 0, y: 0 };
    return {
      x: (event.clientX - rect.left - x) / zoom,
      y: (event.clientY - rect.top - y) / zoom,
    };
  };

  const computeBox = (start, current, shiftKey) => {
    let dx = current.x - start.x;
    let dy = current.y - start.y;

    const keepRatio = Boolean(shiftKey);
    if (keepRatio) {
      const size = Math.max(Math.abs(dx), Math.abs(dy));
      dx = (dx >= 0 ? 1 : -1) * size;
      dy = (dy >= 0 ? 1 : -1) * size;
    }

    const left = dx >= 0 ? start.x : start.x + dx;
    const top = dy >= 0 ? start.y : start.y + dy;
    return {
      x: left,
      y: top,
      width: Math.abs(dx),
      height: Math.abs(dy),
    };
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();

    try {
      overlayRef.current?.setPointerCapture?.(event.pointerId);
    } catch {
      // ignore
    }

    const pt = toFlowPoint(event);
    startRef.current = pt;
    setPreviewBox({ x: pt.x, y: pt.y, width: 0, height: 0 });
  };

  const handlePointerMove = (event) => {
    if (!startRef.current) return;
    event.preventDefault();
    event.stopPropagation();

    const pt = toFlowPoint(event);
    setPreviewBox(computeBox(startRef.current, pt, event.shiftKey));
  };

  const handlePointerUp = (event) => {
    if (!startRef.current) return;
    event.preventDefault();
    event.stopPropagation();

    try {
      overlayRef.current?.releasePointerCapture?.(event.pointerId);
    } catch {
      // ignore
    }

    const endPt = toFlowPoint(event);
    const box = computeBox(startRef.current, endPt, event.shiftKey);
    const startPt = startRef.current;
    startRef.current = null;
    setPreviewBox(null);

    // If user just clicked/tapped without dragging much, place default size centered on pointer
    if (box.width < 14 && box.height < 14) {
      addShape({
        shape: activeShapeTool,
        x: startPt.x - def.defaultWidth / 2,
        y: startPt.y - def.defaultHeight / 2,
        width: def.defaultWidth,
        height: def.defaultHeight,
      });
      return;
    }

    addShape({
      shape: activeShapeTool,
      x: box.x,
      y: box.y,
      width: Math.max(def.minWidth, box.width),
      height: Math.max(def.minHeight, box.height),
    });
  };

  return (
    <div
      ref={overlayRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        startRef.current = null;
        setPreviewBox(null);
      }}
      className="export-exclude absolute inset-0 z-25 touch-none cursor-crosshair select-none"
      style={{ zIndex: 22 }}
      aria-label={`Click and drag to place ${def.label}`}
    >
      {previewBox && previewBox.width > 2 && previewBox.height > 2 && (
        <svg className="h-full w-full pointer-events-none">
          <g transform={`translate(${x}, ${y}) scale(${zoom})`}>
            <rect
              x={previewBox.x}
              y={previewBox.y}
              width={previewBox.width}
              height={previewBox.height}
              rx={
                activeShapeTool === "circle" || activeShapeTool === "ellipse"
                  ? Math.min(previewBox.width, previewBox.height) / 2
                  : activeShapeTool === "roundedRect"
                    ? 14
                    : 4
              }
              fill="rgba(99, 102, 241, 0.14)"
              stroke="#4f46e5"
              strokeWidth={2 / Math.max(zoom, 0.25)}
              strokeDasharray={`${6 / Math.max(zoom, 0.25)} ${4 / Math.max(zoom, 0.25)}`}
            />
          </g>
        </svg>
      )}
    </div>
  );
}
