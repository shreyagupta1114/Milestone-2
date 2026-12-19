export const SNAP_GRID_SIZE = 15;

export const SHAPE_PRESET_COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#f1f5f9", label: "Slate" },
  { value: "#dbeafe", label: "Blue" },
  { value: "#e0e7ff", label: "Indigo" },
  { value: "#d1fae5", label: "Emerald" },
  { value: "#fef08a", label: "Yellow" },
  { value: "#ffe4e6", label: "Rose" },
  { value: "#0f172a", label: "Ink" },
];

export const STROKE_PRESET_COLORS = [
  { value: "#0f172a", label: "Ink" },
  { value: "#475569", label: "Slate" },
  { value: "#4f46e5", label: "Indigo" },
  { value: "#2563eb", label: "Blue" },
  { value: "#059669", label: "Emerald" },
  { value: "#d97706", label: "Amber" },
  { value: "#e11d48", label: "Rose" },
];

export const STROKE_STYLE_OPTIONS = [
  { value: "solid", label: "Solid" },
  { value: "dashed", label: "Dashed" },
  { value: "dotted", label: "Dotted" },
];

export const SHAPE_CATALOG = [
  // Basic shapes
  {
    key: "rectangle",
    label: "Rectangle",
    category: "basic",
    defaultWidth: 180,
    defaultHeight: 110,
    minWidth: 50,
    minHeight: 36,
    lockAspectDefault: false,
    defaults: {
      fill: "#eef2ff",
      stroke: "#4f46e5",
      strokeWidth: 2,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 4,
      text: "",
      fontSize: 14,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "square",
    label: "Square",
    category: "basic",
    defaultWidth: 130,
    defaultHeight: 130,
    minWidth: 48,
    minHeight: 48,
    lockAspectDefault: true,
    defaults: {
      fill: "#e0e7ff",
      stroke: "#4f46e5",
      strokeWidth: 2,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 4,
      text: "",
      fontSize: 14,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "roundedRect",
    label: "Rounded",
    category: "basic",
    defaultWidth: 180,
    defaultHeight: 110,
    minWidth: 56,
    minHeight: 40,
    lockAspectDefault: false,
    defaults: {
      fill: "#dbeafe",
      stroke: "#2563eb",
      strokeWidth: 2,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 18,
      text: "",
      fontSize: 14,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "circle",
    label: "Circle",
    category: "basic",
    defaultWidth: 130,
    defaultHeight: 130,
    minWidth: 48,
    minHeight: 48,
    lockAspectDefault: true,
    defaults: {
      fill: "#d1fae5",
      stroke: "#059669",
      strokeWidth: 2,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 0,
      text: "",
      fontSize: 14,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "ellipse",
    label: "Ellipse",
    category: "basic",
    defaultWidth: 190,
    defaultHeight: 110,
    minWidth: 60,
    minHeight: 40,
    lockAspectDefault: false,
    defaults: {
      fill: "#d1fae5",
      stroke: "#059669",
      strokeWidth: 2,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 0,
      text: "",
      fontSize: 14,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "diamond",
    label: "Diamond",
    category: "basic",
    defaultWidth: 150,
    defaultHeight: 130,
    minWidth: 56,
    minHeight: 56,
    lockAspectDefault: false,
    defaults: {
      fill: "#fef3c7",
      stroke: "#d97706",
      strokeWidth: 2,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 0,
      text: "",
      fontSize: 13,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "triangle",
    label: "Triangle",
    category: "basic",
    defaultWidth: 150,
    defaultHeight: 130,
    minWidth: 56,
    minHeight: 50,
    lockAspectDefault: false,
    defaults: {
      fill: "#ffe4e6",
      stroke: "#e11d48",
      strokeWidth: 2,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 0,
      text: "",
      fontSize: 13,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "star",
    label: "Star",
    category: "basic",
    defaultWidth: 140,
    defaultHeight: 140,
    minWidth: 56,
    minHeight: 56,
    lockAspectDefault: true,
    defaults: {
      fill: "#fef08a",
      stroke: "#ca8a04",
      strokeWidth: 2,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 0,
      text: "",
      fontSize: 13,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "hexagon",
    label: "Hexagon",
    category: "basic",
    defaultWidth: 160,
    defaultHeight: 130,
    minWidth: 60,
    minHeight: 52,
    lockAspectDefault: false,
    defaults: {
      fill: "#f3e8ff",
      stroke: "#7c3aed",
      strokeWidth: 2,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 0,
      text: "",
      fontSize: 13,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },

  // Annotation shapes
  {
    key: "stickyNote",
    label: "Sticky note",
    category: "annotation",
    defaultWidth: 180,
    defaultHeight: 160,
    minWidth: 100,
    minHeight: 90,
    lockAspectDefault: false,
    defaults: {
      fill: "#fef08a",
      stroke: "#eab308",
      strokeWidth: 1,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 6,
      text: "Note...",
      fontSize: 14,
      textColor: "#1e293b",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "textBox",
    label: "Text box",
    category: "annotation",
    defaultWidth: 200,
    defaultHeight: 68,
    minWidth: 70,
    minHeight: 36,
    lockAspectDefault: false,
    defaults: {
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 1,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 4,
      text: "Double-click to edit",
      fontSize: 16,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },

  // Line & arrow shapes
  {
    key: "line",
    label: "Line",
    category: "arrow",
    defaultWidth: 180,
    defaultHeight: 40,
    minWidth: 48,
    minHeight: 28,
    lockAspectDefault: false,
    defaults: {
      fill: "transparent",
      stroke: "#334155",
      strokeWidth: 3,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 0,
      text: "",
      fontSize: 12,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "arrow",
    label: "Arrow",
    category: "arrow",
    defaultWidth: 180,
    defaultHeight: 44,
    minWidth: 52,
    minHeight: 32,
    lockAspectDefault: false,
    defaults: {
      fill: "transparent",
      stroke: "#4f46e5",
      strokeWidth: 3,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 0,
      text: "",
      fontSize: 12,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "doubleArrow",
    label: "Double arrow",
    category: "arrow",
    defaultWidth: 190,
    defaultHeight: 44,
    minWidth: 64,
    minHeight: 32,
    lockAspectDefault: false,
    defaults: {
      fill: "transparent",
      stroke: "#059669",
      strokeWidth: 3,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 0,
      text: "",
      fontSize: 12,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
  {
    key: "curvedArrow",
    label: "Curved arrow",
    category: "arrow",
    defaultWidth: 190,
    defaultHeight: 84,
    minWidth: 64,
    minHeight: 44,
    lockAspectDefault: false,
    defaults: {
      fill: "transparent",
      stroke: "#e11d48",
      strokeWidth: 3,
      strokeStyle: "solid",
      opacity: 1,
      cornerRadius: 0,
      text: "",
      fontSize: 12,
      textColor: "#0f172a",
      rotation: 0,
      showHandles: false,
    },
  },
];

export const SHAPE_MAP = SHAPE_CATALOG.reduce((acc, item) => {
  acc[item.key] = item;
  return acc;
}, {});

export function getShapeDefinition(shapeKey) {
  return SHAPE_MAP[shapeKey] || SHAPE_MAP.rectangle;
}

export function isShapeNode(node) {
  return node?.type === "shapeNode";
}

export function isPageNode(node) {
  return !node?.type || node.type === "pageNode";
}

export function getStrokeDasharray(strokeStyle, strokeWidth = 2) {
  if (strokeStyle === "dashed") {
    return `${Math.max(strokeWidth * 3.5, 8)} ${Math.max(strokeWidth * 2, 5)}`;
  }
  if (strokeStyle === "dotted") {
    return `${Math.max(strokeWidth, 1.5)} ${Math.max(strokeWidth * 2.2, 4)}`;
  }
  return undefined;
}

export function getNodeDimensions(node) {
  if (!node) return { width: 180, height: 110 };
  if (isShapeNode(node)) {
    const def = getShapeDefinition(node.data?.shape);
    const width = Number(node.width ?? node.style?.width ?? def.defaultWidth) || def.defaultWidth;
    const height = Number(node.height ?? node.style?.height ?? def.defaultHeight) || def.defaultHeight;
    return { width, height };
  }
  // PageNode default card size
  return {
    width: Number(node.width ?? node.style?.width ?? 216) || 216,
    height: Number(node.height ?? node.style?.height ?? 116) || 116,
  };
}

export function createShapeNode({ shape, x, y, width, height, zIndex = 10 }) {
  const def = getShapeDefinition(shape);
  const finalWidth = Math.max(
    def.minWidth,
    Math.round(width || def.defaultWidth)
  );
  const finalHeight = Math.max(
    def.minHeight,
    Math.round(height || def.defaultHeight)
  );
  const id = `shape-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    id,
    type: "shapeNode",
    position: {
      x: Math.round(x),
      y: Math.round(y),
    },
    style: {
      width: finalWidth,
      height: finalHeight,
    },
    zIndex,
    selected: true,
    data: {
      shape: def.key,
      ...def.defaults,
    },
  };
}

export function supportsCornerRadius(shapeKey) {
  return ["rectangle", "roundedRect", "stickyNote"].includes(shapeKey);
}

export function isArrowShape(shapeKey) {
  return ["line", "arrow", "doubleArrow", "curvedArrow"].includes(shapeKey);
}
