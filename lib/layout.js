const HORIZONTAL_SPACING = 260;
const VERTICAL_SPACING = 170;

export const DEFAULT_EDGE_COLOR = "#64748b";
export const EDGE_TYPE_OPTIONS = [
  { value: "default", label: "Smooth" },
  { value: "straight", label: "Straight" },
  { value: "step", label: "Step" },
];

export const EDGE_COLOR_OPTIONS = [
  { value: "#64748b", label: "Slate" },
  { value: "#4f46e5", label: "Indigo" },
  { value: "#10b981", label: "Emerald" },
  { value: "#f59e0b", label: "Amber" },
  { value: "#e11d48", label: "Rose" },
];

/**
 * Normalizes an edge so arrowheads (arrowclosed), color, dashed style,
 * label styling, and line type are consistent and persisted cleanly.
 */
export function normalizeEdge(edge, fallbackType = "default") {
  const color =
    edge?.data?.color ||
    edge?.style?.stroke ||
    edge?.markerEnd?.color ||
    DEFAULT_EDGE_COLOR;

  const dashed =
    typeof edge?.data?.dashed === "boolean"
      ? edge.data.dashed
      : Boolean(edge?.style?.strokeDasharray);

  const validTypes = new Set(["default", "straight", "step", "smoothstep"]);
  const type = validTypes.has(edge?.type) ? edge.type : fallbackType;

  return {
    ...edge,
    type,
    label: typeof edge?.label === "string" ? edge.label : "",
    style: {
      ...(edge?.style || {}),
      stroke: color,
      strokeWidth: edge?.style?.strokeWidth || 2,
      strokeDasharray: dashed ? "6 4" : undefined,
    },
    markerEnd: {
      type: "arrowclosed",
      color,
      width: 18,
      height: 18,
    },
    labelStyle: {
      fill: "#0f172a",
      fontSize: 11,
      fontWeight: 600,
    },
    labelBgStyle: {
      fill: "#ffffff",
      fillOpacity: 0.94,
    },
    labelBgPadding: [6, 4],
    labelBgBorderRadius: 6,
    data: {
      ...(edge?.data || {}),
      color,
      dashed,
    },
  };
}

/**
 * Generates a simple unique ID for newly created pages.
 */
export function createPageId(prefix = "page") {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

/**
 * Generates a unique ID for freehand drawing strokes.
 */
export function createStrokeId() {
  return createPageId("stroke");
}

/**
 * Converts a flat array of AI/template page objects ({ id, title, purpose, parentId, notes, status })
 * into React Flow nodes and edges with an automatic top-down tree layout.
 */
export function buildTreeLayout(pages) {
  if (!Array.isArray(pages) || pages.length === 0) {
    return { nodes: [], edges: [] };
  }

  const normalized = pages.map((page, index) => ({
    id: String(page.id || `page-${index + 1}`),
    title: String(page.title || "Untitled Page").trim() || "Untitled Page",
    purpose: String(page.purpose || "").trim(),
    notes: String(page.notes || "").trim(),
    status: ["planned", "designed", "built"].includes(page.status)
      ? page.status
      : "planned",
    parentId: page.parentId ? String(page.parentId) : null,
  }));

  const idSet = new Set(normalized.map((p) => p.id));
  const childrenMap = new Map();
  const roots = [];

  for (const page of normalized) {
    const validParent =
      page.parentId && page.parentId !== page.id && idSet.has(page.parentId)
        ? page.parentId
        : null;

    if (!validParent) {
      roots.push(page);
    } else {
      if (!childrenMap.has(validParent)) {
        childrenMap.set(validParent, []);
      }
      childrenMap.get(validParent).push(page);
    }
  }

  // Fallback: if a cycle prevented any roots, pick the first page as root.
  if (roots.length === 0 && normalized.length > 0) {
    roots.push(normalized[0]);
  }

  const visited = new Set();
  const subtreeWidths = new Map();

  function measureWidth(nodeId) {
    if (visited.has(nodeId)) return 1;
    visited.add(nodeId);

    const children = (childrenMap.get(nodeId) || []).filter(
      (child) => !visited.has(child.id)
    );
    if (children.length === 0) {
      subtreeWidths.set(nodeId, 1);
      return 1;
    }

    let total = 0;
    for (const child of children) {
      total += measureWidth(child.id);
    }
    const width = Math.max(1, total);
    subtreeWidths.set(nodeId, width);
    return width;
  }

  for (const root of roots) {
    measureWidth(root.id);
  }

  // Include any unvisited pages (from disconnected cycles).
  for (const page of normalized) {
    if (!visited.has(page.id)) {
      roots.push(page);
      measureWidth(page.id);
    }
  }

  const positioned = new Set();
  const nodes = [];
  const edges = [];

  function assignPosition(page, depth, startUnit) {
    if (positioned.has(page.id)) return;
    positioned.add(page.id);

    const myWidth = subtreeWidths.get(page.id) || 1;
    const centerUnit = startUnit + myWidth / 2;

    nodes.push({
      id: page.id,
      type: "pageNode",
      position: {
        x: Math.round((centerUnit - 0.5) * HORIZONTAL_SPACING),
        y: depth * VERTICAL_SPACING,
      },
      data: {
        title: page.title,
        purpose: page.purpose,
        notes: page.notes,
        status: page.status,
      },
    });

    const children = (childrenMap.get(page.id) || []).filter(
      (child) => !positioned.has(child.id)
    );

    let cursor = startUnit;
    for (const child of children) {
      const childWidth = subtreeWidths.get(child.id) || 1;
      edges.push(
        normalizeEdge(
          {
            id: `edge-${page.id}-${child.id}`,
            source: page.id,
            target: child.id,
            type: "default",
            animated: false,
          },
          "default"
        )
      );
      assignPosition(child, depth + 1, cursor);
      cursor += childWidth;
    }
  }

  let rootCursor = 0;
  for (const root of roots) {
    const rootWidth = subtreeWidths.get(root.id) || 1;
    assignPosition(root, 0, rootCursor);
    rootCursor += rootWidth;
  }

  // Center tree roughly around x = 0 for nice fitView framing.
  if (nodes.length > 0) {
    const minX = Math.min(...nodes.map((n) => n.position.x));
    const maxX = Math.max(...nodes.map((n) => n.position.x));
    const offsetX = Math.round((minX + maxX) / 2);
    for (const node of nodes) {
      node.position.x -= offsetX;
    }
  }

  return { nodes, edges };
}

/**
 * Computes a position for a single new node added under an optional parent node.
 */
export function getChildNodePosition(existingNodes, parentId) {
  const pageNodes = Array.isArray(existingNodes)
    ? existingNodes.filter((n) => !n?.type || n.type === "pageNode")
    : [];

  if (pageNodes.length === 0) {
    return { x: 0, y: 0 };
  }

  if (parentId) {
    const parent = pageNodes.find((n) => n.id === parentId);
    if (parent) {
      const siblingsCount = pageNodes.filter(
        (n) =>
          Math.abs(n.position.y - (parent.position.y + VERTICAL_SPACING)) < 40
      ).length;
      const offset = (siblingsCount % 2 === 0 ? 1 : -1) * Math.ceil(siblingsCount / 2) * 240;
      return {
        x: Math.round(parent.position.x + offset),
        y: Math.round(parent.position.y + VERTICAL_SPACING),
      };
    }
  }

  const maxX = Math.max(...pageNodes.map((n) => n.position.x));
  const firstY = pageNodes[0].position.y || 0;
  return {
    x: Math.round(maxX + HORIZONTAL_SPACING),
    y: Math.round(firstY),
  };
}

/**
 * Converts React Flow page nodes and edges back to a clean serializable page array
 * for AI context or JSON export. Ignores decorative shapeNode items.
 */
export function serializeSitemap(nodes = [], edges = []) {
  const pageNodes = nodes.filter((node) => !node?.type || node.type === "pageNode");
  const pageIds = new Set(pageNodes.map((node) => node.id));

  const parentByTarget = new Map();
  for (const edge of edges) {
    if (
      edge.source &&
      edge.target &&
      pageIds.has(edge.source) &&
      pageIds.has(edge.target) &&
      !parentByTarget.has(edge.target)
    ) {
      parentByTarget.set(edge.target, edge.source);
    }
  }

  return pageNodes.map((node) => ({
    id: node.id,
    title: node.data?.title || "Untitled Page",
    purpose: node.data?.purpose || "",
    notes: node.data?.notes || "",
    status: node.data?.status || "planned",
    parentId: parentByTarget.get(node.id) || null,
  }));
}
