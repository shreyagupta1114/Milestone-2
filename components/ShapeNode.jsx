"use client";

import { memo, useEffect, useRef, useState } from "react";
import { Handle, Position } from "reactflow";
import { NodeResizer } from "@reactflow/node-resizer";
import { useProject } from "@/context/ProjectContext";
import {
  getShapeDefinition,
  getStrokeDasharray,
  isArrowShape,
} from "@/lib/shapes";

/**
 * Generates SVG geometry for all 15 supported shapes scaled to exact width/height.
 */
function renderShapeSvg({
  id,
  shape,
  width,
  height,
  fill,
  stroke,
  strokeWidth,
  strokeStyle,
  cornerRadius,
  selected,
}) {
  const sw = Math.max(0, Number(strokeWidth) || 2);
  const pad = Math.max(sw / 2 + 2, 4);
  const innerW = Math.max(width - pad * 2, 8);
  const innerH = Math.max(height - pad * 2, 8);
  const cx = width / 2;
  const cy = height / 2;
  const dash = getStrokeDasharray(strokeStyle, sw);

  const commonProps = {
    fill: fill || "transparent",
    stroke: stroke || "transparent",
    strokeWidth: sw,
    strokeDasharray: dash,
    strokeLinejoin: "round",
    strokeLinecap: "round",
  };

  if (shape === "rectangle" || shape === "square" || shape === "roundedRect") {
    const maxR = Math.min(innerW, innerH) / 2;
    const rx = Math.max(0, Math.min(Number(cornerRadius) || 0, maxR));
    return (
      <rect
        x={pad}
        y={pad}
        width={innerW}
        height={innerH}
        rx={rx}
        ry={rx}
        {...commonProps}
      />
    );
  }

  if (shape === "circle") {
    const r = Math.max(Math.min(innerW, innerH) / 2, 4);
    return <circle cx={cx} cy={cy} r={r} {...commonProps} />;
  }

  if (shape === "ellipse") {
    return (
      <ellipse cx={cx} cy={cy} rx={innerW / 2} ry={innerH / 2} {...commonProps} />
    );
  }

  if (shape === "diamond") {
    const pts = `${cx},${pad} ${width - pad},${cy} ${cx},${height - pad} ${pad},${cy}`;
    return <polygon points={pts} {...commonProps} />;
  }

  if (shape === "triangle") {
    const pts = `${cx},${pad} ${width - pad},${height - pad} ${pad},${height - pad}`;
    return <polygon points={pts} {...commonProps} />;
  }

  if (shape === "hexagon") {
    const inset = innerW * 0.22;
    const pts = [
      `${pad + inset},${pad}`,
      `${width - pad - inset},${pad}`,
      `${width - pad},${cy}`,
      `${width - pad - inset},${height - pad}`,
      `${pad + inset},${height - pad}`,
      `${pad},${cy}`,
    ].join(" ");
    return <polygon points={pts} {...commonProps} />;
  }

  if (shape === "star") {
    const outerRx = innerW / 2;
    const outerRy = innerH / 2;
    const innerRx = outerRx * 0.44;
    const innerRy = outerRy * 0.44;
    const points = [];
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const rx = i % 2 === 0 ? outerRx : innerRx;
      const ry = i % 2 === 0 ? outerRy : innerRy;
      points.push(`${cx + Math.cos(angle) * rx},${cy + Math.sin(angle) * ry}`);
    }
    return <polygon points={points.join(" ")} {...commonProps} />;
  }

  if (shape === "stickyNote") {
    const fold = Math.min(24, innerW * 0.18, innerH * 0.18);
    const rx = Math.max(0, Math.min(Number(cornerRadius) || 4, 14));
    const pathD = [
      `M ${pad + rx} ${pad}`,
      `L ${width - pad - rx} ${pad}`,
      `Q ${width - pad} ${pad} ${width - pad} ${pad + rx}`,
      `L ${width - pad} ${height - pad - fold}`,
      `L ${width - pad - fold} ${height - pad}`,
      `L ${pad + rx} ${height - pad}`,
      `Q ${pad} ${height - pad} ${pad} ${height - pad - rx}`,
      `L ${pad} ${pad + rx}`,
      `Q ${pad} ${pad} ${pad + rx} ${pad}`,
      "Z",
    ].join(" ");

    const foldD = `M ${width - pad - fold} ${height - pad} L ${width - pad - fold} ${height - pad - fold} L ${width - pad} ${height - pad - fold} Z`;

    return (
      <g>
        <path d={pathD} {...commonProps} />
        <path
          d={foldD}
          fill="rgba(15, 23, 42, 0.1)"
          stroke={stroke || "transparent"}
          strokeWidth={Math.min(sw, 1.5)}
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (shape === "textBox") {
    const showGuide =
      selected && (!stroke || stroke === "transparent");
    return (
      <rect
        x={pad}
        y={pad}
        width={innerW}
        height={innerH}
        rx={4}
        fill={fill || "transparent"}
        stroke={showGuide ? "#94a3b8" : stroke || "transparent"}
        strokeWidth={showGuide ? 1 : sw}
        strokeDasharray={showGuide ? "4 4" : dash}
      />
    );
  }

  // Lines & Arrows
  const arrowColor =
    stroke && stroke !== "transparent" ? stroke : "#334155";
  const markerEndId = `arrow-end-${id}`;
  const markerStartId = `arrow-start-${id}`;
  const headLen = Math.max(8, Math.min(18, sw * 4));
  const headPad = headLen * 0.9 + 4;

  if (shape === "line") {
    return (
      <line
        x1={pad + 2}
        y1={cy}
        x2={width - pad - 2}
        y2={cy}
        stroke={arrowColor}
        strokeWidth={sw}
        strokeDasharray={dash}
        strokeLinecap="round"
      />
    );
  }

  if (shape === "arrow") {
    return (
      <g>
        <defs>
          <marker
            id={markerEndId}
            markerWidth={headLen}
            markerHeight={headLen}
            refX={headLen - 2}
            refY={headLen / 2}
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path
              d={`M 0 0 L ${headLen} ${headLen / 2} L 0 ${headLen} z`}
              fill={arrowColor}
            />
          </marker>
        </defs>
        <line
          x1={pad + 2}
          y1={cy}
          x2={Math.max(pad + 6, width - headPad)}
          y2={cy}
          stroke={arrowColor}
          strokeWidth={sw}
          strokeDasharray={dash}
          strokeLinecap="round"
          markerEnd={`url(#${markerEndId})`}
        />
      </g>
    );
  }

  if (shape === "doubleArrow") {
    return (
      <g>
        <defs>
          <marker
            id={markerStartId}
            markerWidth={headLen}
            markerHeight={headLen}
            refX={2}
            refY={headLen / 2}
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path
              d={`M ${headLen} 0 L 0 ${headLen / 2} L ${headLen} ${headLen} z`}
              fill={arrowColor}
            />
          </marker>
          <marker
            id={markerEndId}
            markerWidth={headLen}
            markerHeight={headLen}
            refX={headLen - 2}
            refY={headLen / 2}
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path
              d={`M 0 0 L ${headLen} ${headLen / 2} L 0 ${headLen} z`}
              fill={arrowColor}
            />
          </marker>
        </defs>
        <line
          x1={headPad}
          y1={cy}
          x2={Math.max(headPad + 6, width - headPad)}
          y2={cy}
          stroke={arrowColor}
          strokeWidth={sw}
          strokeDasharray={dash}
          strokeLinecap="round"
          markerStart={`url(#${markerStartId})`}
          markerEnd={`url(#${markerEndId})`}
        />
      </g>
    );
  }

  if (shape === "curvedArrow") {
    const startX = pad + 4;
    const startY = height - pad - 8;
    const endX = Math.max(startX + 12, width - headPad);
    const endY = pad + 10;
    const ctrlX = width * 0.42;
    const ctrlY = Math.max(pad - 6, 4);
    return (
      <g>
        <defs>
          <marker
            id={markerEndId}
            markerWidth={headLen}
            markerHeight={headLen}
            refX={headLen - 2}
            refY={headLen / 2}
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path
              d={`M 0 0 L ${headLen} ${headLen / 2} L 0 ${headLen} z`}
              fill={arrowColor}
            />
          </marker>
        </defs>
        <path
          d={`M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`}
          fill="none"
          stroke={arrowColor}
          strokeWidth={sw}
          strokeDasharray={dash}
          strokeLinecap="round"
          markerEnd={`url(#${markerEndId})`}
        />
      </g>
    );
  }

  return (
    <rect x={pad} y={pad} width={innerW} height={innerH} {...commonProps} />
  );
}

function ShapeNode({ id, data, selected }) {
  const { drawMode, updateShape } = useProject();
  const shapeKey = data?.shape || "rectangle";
  const def = getShapeDefinition(shapeKey);

  const containerRef = useRef(null);
  const textareaRef = useRef(null);
  const [size, setSize] = useState({
    width: def.defaultWidth,
    height: def.defaultHeight,
  });
  const [isEditing, setIsEditing] = useState(false);

  // Track exact rendered dimensions for pixel-crisp SVG geometry
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const w = el.offsetWidth || def.defaultWidth;
      const h = el.offsetHeight || def.defaultHeight;
      setSize((prev) =>
        prev.width === w && prev.height === h ? prev : { width: w, height: h }
      );
    };

    updateSize();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [def.defaultWidth, def.defaultHeight]);

  // Focus inline text editor on double-click
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  // Exit editing if deselected or draw mode activates
  useEffect(() => {
    if (!selected || drawMode) {
      setIsEditing(false);
    }
  }, [selected, drawMode]);

  const {
    fill = def.defaults.fill,
    stroke = def.defaults.stroke,
    strokeWidth = def.defaults.strokeWidth,
    strokeStyle = def.defaults.strokeStyle,
    opacity = def.defaults.opacity,
    cornerRadius = def.defaults.cornerRadius,
    text = "",
    fontSize = def.defaults.fontSize,
    textColor = def.defaults.textColor,
    rotation = 0,
    showHandles = false,
  } = data || {};

  const arrowLike = isArrowShape(shapeKey);
  const handlesVisible = Boolean(selected && showHandles && !drawMode);

  const handleDoubleClick = (event) => {
    if (drawMode) return;
    event.stopPropagation();
    setIsEditing(true);
  };

  return (
    <div
      ref={containerRef}
      onDoubleClick={handleDoubleClick}
      className={`relative h-full w-full ${
        drawMode ? "pointer-events-none" : "cursor-move"
      }`}
      style={{
        minWidth: def.minWidth,
        minHeight: def.minHeight,
        opacity: Math.max(0.1, Math.min(1, Number(opacity) ?? 1)),
      }}
    >
      <NodeResizer
        isVisible={Boolean(selected && !drawMode && !isEditing)}
        minWidth={def.minWidth}
        minHeight={def.minHeight}
        lineClassName="!border-brand-500"
        handleClassName="!h-3 !w-3 !rounded-full !border-2 !border-white !bg-brand-600"
      />

      {/* Optional connector handles (hidden by default; shown when toggled on a selected shape) */}
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        isConnectable={handlesVisible}
        className={handlesVisible ? "" : "!opacity-0 !pointer-events-none"}
      />
      <Handle
        id="left"
        type="target"
        position={Position.Left}
        isConnectable={handlesVisible}
        className={handlesVisible ? "" : "!opacity-0 !pointer-events-none"}
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        isConnectable={handlesVisible}
        className={handlesVisible ? "" : "!opacity-0 !pointer-events-none"}
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        isConnectable={handlesVisible}
        className={handlesVisible ? "" : "!opacity-0 !pointer-events-none"}
      />

      {/* Rotatable shape body */}
      <div
        className={`relative h-full w-full ${
          shapeKey === "stickyNote" ? "drop-shadow-md" : ""
        }`}
        style={{
          transform: rotation ? `rotate(${rotation}deg)` : undefined,
          transformOrigin: "center center",
        }}
      >
        <svg
          width={size.width}
          height={size.height}
          viewBox={`0 0 ${size.width} ${size.height}`}
          className="block h-full w-full overflow-visible"
          aria-hidden="true"
        >
          {renderShapeSvg({
            id,
            shape: shapeKey,
            width: size.width,
            height: size.height,
            fill,
            stroke,
            strokeWidth,
            strokeStyle,
            cornerRadius,
            selected,
          })}
        </svg>

        {/* Centered text overlay / inline editor */}
        <div
          className={`absolute inset-0 flex items-center justify-center p-3 ${
            isEditing ? "pointer-events-auto" : "pointer-events-none"
          } ${arrowLike ? "items-start pt-0 -translate-y-4" : ""}`}
        >
          {isEditing ? (
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => updateShape(id, { text: e.target.value })}
              onBlur={() => setIsEditing(false)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey)) {
                  e.preventDefault();
                  setIsEditing(false);
                }
              }}
              rows={2}
              style={{
                fontSize: `${fontSize}px`,
                color: textColor,
              }}
              className="nodrag nowheel w-full max-h-full resize-none rounded-md border border-brand-400 bg-white/90 px-1.5 py-1 text-center font-medium leading-snug focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            />
          ) : text ? (
            <p
              style={{
                fontSize: `${fontSize}px`,
                color: textColor,
              }}
              className={`max-h-full max-w-full overflow-hidden whitespace-pre-wrap break-words text-center font-medium leading-snug ${
                arrowLike ? "rounded bg-white/90 px-1.5 py-0.5 shadow-sm" : ""
              }`}
            >
              {text}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default memo(ShapeNode);
