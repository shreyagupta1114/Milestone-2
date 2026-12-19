"use client";

import { useRef, useState } from "react";
import { useViewport } from "reactflow";
import { useProject } from "@/context/ProjectContext";
import { createStrokeId } from "@/lib/layout";

/**
 * Converts a list of flow-coordinate points into a smooth SVG path string.
 */
function pointsToSvgPath(points) {
  if (!Array.isArray(points) || points.length === 0) return "";
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x} ${p.y} L ${p.x + 0.01} ${p.y + 0.01}`;
  }
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x} ${points[i].y} ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

/**
 * Distance from point P to line segment AB in flow coordinates.
 */
function distanceToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function strokeHitTest(stroke, point, radius) {
  const pts = stroke?.points || [];
  if (pts.length === 0) return false;
  const threshold = radius + (stroke.width || 3) / 2;
  if (pts.length === 1) {
    return Math.hypot(point.x - pts[0].x, point.y - pts[0].y) <= threshold;
  }
  for (let i = 0; i < pts.length - 1; i++) {
    if (distanceToSegment(point, pts[i], pts[i + 1]) <= threshold) {
      return true;
    }
  }
  return false;
}

export default function DrawingOverlay() {
  const { x, y, zoom } = useViewport();
  const {
    drawings,
    drawMode,
    drawTool,
    penColor,
    strokeWidth,
    addStroke,
    commitDrawings,
  } = useProject();

  const svgRef = useRef(null);
  const activePointerIdRef = useRef(null);
  const isErasingRef = useRef(false);
  const erasedIdsRef = useRef(new Set());
  const draftStrokeRef = useRef(null);

  const [draftStroke, setDraftStroke] = useState(null);
  const [erasedPreviewIds, setErasedPreviewIds] = useState([]);

  const toFlowPoint = (event) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || !zoom) return { x: 0, y: 0 };
    return {
      x: Math.round(((event.clientX - rect.left - x) / zoom) * 100) / 100,
      y: Math.round(((event.clientY - rect.top - y) / zoom) * 100) / 100,
    };
  };

  const markErasedAtPoint = (point) => {
    const eraserRadius = 16 / Math.max(zoom, 0.2);
    let changed = false;
    for (const stroke of drawings) {
      if (erasedIdsRef.current.has(stroke.id)) continue;
      if (strokeHitTest(stroke, point, eraserRadius)) {
        erasedIdsRef.current.add(stroke.id);
        changed = true;
      }
    }
    if (changed) {
      setErasedPreviewIds(Array.from(erasedIdsRef.current));
    }
  };

  const handlePointerDown = (event) => {
    if (!drawMode) return;
    // Ignore right-click on mouse
    if (event.pointerType === "mouse" && event.button !== 0) return;
    // Allow single active stroke at a time
    if (activePointerIdRef.current !== null) return;

    event.preventDefault();
    event.stopPropagation();

    activePointerIdRef.current = event.pointerId;
    try {
      svgRef.current?.setPointerCapture?.(event.pointerId);
    } catch {
      // ignore if capture unavailable
    }

    const pt = toFlowPoint(event);

    if (drawTool === "eraser") {
      isErasingRef.current = true;
      erasedIdsRef.current = new Set();
      setErasedPreviewIds([]);
      markErasedAtPoint(pt);
      return;
    }

    const newStroke = {
      id: createStrokeId(),
      color: penColor,
      width: strokeWidth,
      points: [pt],
    };
    draftStrokeRef.current = newStroke;
    setDraftStroke(newStroke);
  };

  const handlePointerMove = (event) => {
    if (!drawMode || activePointerIdRef.current !== event.pointerId) return;
    event.preventDefault();
    event.stopPropagation();

    const pt = toFlowPoint(event);

    if (isErasingRef.current) {
      markErasedAtPoint(pt);
      return;
    }

    if (!draftStrokeRef.current) return;
    const prevPoints = draftStrokeRef.current.points;
    const last = prevPoints[prevPoints.length - 1];
    // Skip microscopic jitter (< 1.5px in screen space)
    if (last && Math.hypot(pt.x - last.x, pt.y - last.y) * zoom < 1.5) {
      return;
    }

    const updated = {
      ...draftStrokeRef.current,
      points: [...prevPoints, pt],
    };
    draftStrokeRef.current = updated;
    setDraftStroke(updated);
  };

  const finishInteraction = (event) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    try {
      svgRef.current?.releasePointerCapture?.(event.pointerId);
    } catch {
      // ignore
    }
    activePointerIdRef.current = null;

    if (isErasingRef.current) {
      isErasingRef.current = false;
      const toRemove = erasedIdsRef.current;
      erasedIdsRef.current = new Set();
      setErasedPreviewIds([]);
      if (toRemove.size > 0) {
        commitDrawings(drawings.filter((stroke) => !toRemove.has(stroke.id)));
      }
      return;
    }

    if (draftStrokeRef.current) {
      const completed = draftStrokeRef.current;
      draftStrokeRef.current = null;
      setDraftStroke(null);
      addStroke(completed);
    }
  };

  const visibleDrawings = drawings.filter(
    (stroke) => !erasedPreviewIds.includes(stroke.id)
  );

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishInteraction}
      onPointerCancel={finishInteraction}
      aria-label={drawMode ? "Freehand drawing layer active" : "Canvas annotations"}
      className={`absolute inset-0 h-full w-full select-none ${
        drawMode
          ? drawTool === "eraser"
            ? "z-20 touch-none cursor-cell"
            : "z-20 touch-none cursor-crosshair"
          : "z-[5] pointer-events-none"
      }`}
      style={{
        pointerEvents: drawMode ? "auto" : "none",
      }}
    >
      <g transform={`translate(${x}, ${y}) scale(${zoom})`}>
        {visibleDrawings.map((stroke) => (
          <path
            key={stroke.id}
            d={pointsToSvgPath(stroke.points)}
            stroke={stroke.color || "#4f46e5"}
            strokeWidth={stroke.width || 3}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
        {draftStroke && (
          <path
            d={pointsToSvgPath(draftStroke.points)}
            stroke={draftStroke.color}
            strokeWidth={draftStroke.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        )}
      </g>
    </svg>
  );
}
