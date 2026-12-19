"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  MarkerType,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
} from "reactflow";
import {
  DEFAULT_EDGE_COLOR,
  createPageId,
  getChildNodePosition,
  normalizeEdge,
} from "@/lib/layout";
import {
  createShapeNode,
  getNodeDimensions,
  isPageNode,
  isShapeNode,
} from "@/lib/shapes";

const ProjectContext = createContext(null);

const AUTOSAVE_DELAY_MS = 800;
const MAX_DRAWING_HISTORY = 50;

function withArrowMarker(edge, fallbackType = "default") {
  const normalized = normalizeEdge(edge, fallbackType);
  return {
    ...normalized,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: normalized.data?.color || DEFAULT_EDGE_COLOR,
      width: 18,
      height: 18,
    },
  };
}

export function ProjectProvider({ projectId, children }) {
  const [project, setProject] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [drawings, setDrawings] = useState([]);

  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);
  const [defaultEdgeType, setDefaultEdgeType] = useState("default");

  // Shapes & grid state
  const [activeShapeTool, setActiveShapeTool] = useState(null);
  const [snapToGrid, setSnapToGrid] = useState(false);

  // Drawing mode & tool state
  const [drawMode, setDrawMode] = useState(false);
  const [drawTool, setDrawTool] = useState("pen"); // "pen" | "eraser"
  const [penColor, setPenColor] = useState("#4f46e5");
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [historyPast, setHistoryPast] = useState([]);
  const [historyFuture, setHistoryFuture] = useState([]);

  // Toast notifications
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveStatus, setSaveStatus] = useState("idle"); // idle | saving | saved | error
  const [saveError, setSaveError] = useState("");
  const [fitViewToken, setFitViewToken] = useState(0);

  // Track whether initial fetch finished and whether local edits happened
  const hasLoadedRef = useRef(false);
  const isDirtyRef = useRef(false);
  const latestDataRef = useRef({ nodes: [], edges: [], drawings: [] });
  const edgesRef = useRef([]);
  const drawingsRef = useRef([]);
  const historyPastRef = useRef([]);
  const historyFutureRef = useRef([]);

  useEffect(() => {
    latestDataRef.current = { nodes, edges, drawings };
    edgesRef.current = edges;
    drawingsRef.current = drawings;
  }, [nodes, edges, drawings]);

  useEffect(() => {
    historyPastRef.current = historyPast;
    historyFutureRef.current = historyFuture;
  }, [historyPast, historyFuture]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message, tone = "info") => {
    if (!message) return;
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, tone });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  // Fetch project from API route
  const fetchProject = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError("");
    hasLoadedRef.current = false;
    isDirtyRef.current = false;

    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Failed to load project.");
      }

      const loaded = data.project;
      const loadedNodes = Array.isArray(loaded?.nodes) ? loaded.nodes : [];
      const loadedEdges = Array.isArray(loaded?.edges)
        ? loaded.edges.map((e) => withArrowMarker(e, "default"))
        : [];
      const loadedDrawings = Array.isArray(loaded?.drawings)
        ? loaded.drawings
        : [];

      setProject(loaded);
      setNodes(loadedNodes);
      setEdges(loadedEdges);
      setDrawings(loadedDrawings);
      drawingsRef.current = loadedDrawings;
      historyPastRef.current = [];
      historyFutureRef.current = [];
      setHistoryPast([]);
      setHistoryFuture([]);
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      setDrawMode(false);
      setActiveShapeTool(null);
      setSaveStatus("saved");
      setSaveError("");
      hasLoadedRef.current = true;
      setFitViewToken((t) => t + 1);
    } catch (err) {
      setError(err.message || "Unable to load this project.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  // Persist nodes, edges & drawings to API
  const persistCanvas = useCallback(
    async (nodesToSave, edgesToSave, drawingsToSave) => {
      if (!projectId) return false;
      setSaveStatus("saving");
      setSaveError("");

      try {
        const response = await fetch(`/api/projects/${projectId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nodes: nodesToSave,
            edges: edgesToSave,
            drawings: drawingsToSave,
          }),
        });
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.error || "Autosave failed.");
        }

        if (data.project) {
          setProject(data.project);
        }
        isDirtyRef.current = false;
        setSaveStatus("saved");
        return true;
      } catch (err) {
        setSaveStatus("error");
        setSaveError(err.message || "Could not save changes.");
        return false;
      }
    },
    [projectId]
  );

  // Debounced autosave when nodes, edges, or drawings change
  useEffect(() => {
    if (!hasLoadedRef.current || !isDirtyRef.current) return;

    setSaveStatus("saving");
    const timer = setTimeout(() => {
      persistCanvas(nodes, edges, drawings);
    }, AUTOSAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [nodes, edges, drawings, persistCanvas]);

  const markDirty = useCallback(() => {
    if (hasLoadedRef.current) {
      isDirtyRef.current = true;
    }
  }, []);

  const onNodesChange = useCallback(
    (changes) => {
      const shouldSave = changes.some(
        (c) =>
          (c.type === "position" && c.dragging === false) ||
          (c.type === "dimensions" && c.resizing === false) ||
          c.type === "remove" ||
          c.type === "add"
      );
      if (shouldSave) {
        markDirty();
      }

      const removedIds = changes
        .filter((c) => c.type === "remove")
        .map((c) => c.id);
      if (removedIds.length > 0) {
        setSelectedNodeId((curr) => (removedIds.includes(curr) ? null : curr));
      }

      setNodes((current) => applyNodeChanges(changes, current));
    },
    [markDirty]
  );

  const onEdgesChange = useCallback(
    (changes) => {
      const shouldSave = changes.some(
        (c) => c.type === "remove" || c.type === "add"
      );
      if (shouldSave) {
        markDirty();
      }

      const removedIds = changes
        .filter((c) => c.type === "remove")
        .map((c) => c.id);
      if (removedIds.length > 0) {
        setSelectedEdgeId((curr) => (removedIds.includes(curr) ? null : curr));
      }

      setEdges((current) => applyEdgeChanges(changes, current));
    },
    [markDirty]
  );

  const onConnect = useCallback(
    (connection) => {
      if (!connection?.source || !connection?.target) return;

      // Block self-connections
      if (connection.source === connection.target) {
        showToast("Cannot connect a page to itself.", "warning");
        return;
      }

      // Block duplicate edges between the same source & target
      const isDuplicate = edgesRef.current.some(
        (edge) =>
          edge.source === connection.source && edge.target === connection.target
      );
      if (isDuplicate) {
        showToast("These pages are already connected.", "warning");
        return;
      }

      const newEdgeId = `edge-${connection.source}-${connection.target}-${Date.now().toString(36)}`;
      const newEdge = withArrowMarker(
        {
          id: newEdgeId,
          source: connection.source,
          target: connection.target,
          sourceHandle: connection.sourceHandle || null,
          targetHandle: connection.targetHandle || null,
          type: defaultEdgeType,
          label: "",
          data: {
            color: DEFAULT_EDGE_COLOR,
            dashed: false,
          },
        },
        defaultEdgeType
      );

      markDirty();
      setEdges((current) => addEdge(newEdge, current));
      setSelectedNodeId(null);
      setSelectedEdgeId(newEdgeId);
    },
    [defaultEdgeType, markDirty, showToast]
  );

  const updateEdge = useCallback(
    (edgeId, patch) => {
      if (!edgeId || !patch) return;
      markDirty();
      setEdges((current) =>
        current.map((edge) => {
          if (edge.id !== edgeId) return edge;
          const nextColor = patch.color ?? edge.data?.color ?? DEFAULT_EDGE_COLOR;
          const nextDashed =
            typeof patch.dashed === "boolean"
              ? patch.dashed
              : Boolean(edge.data?.dashed);
          const nextLabel =
            patch.label !== undefined ? patch.label : edge.label || "";
          const nextType = patch.type || edge.type || defaultEdgeType;

          return withArrowMarker(
            {
              ...edge,
              type: nextType,
              label: nextLabel,
              data: {
                ...(edge.data || {}),
                color: nextColor,
                dashed: nextDashed,
              },
              style: {
                ...(edge.style || {}),
                stroke: nextColor,
                strokeWidth: edge.style?.strokeWidth || 2,
                strokeDasharray: nextDashed ? "6 4" : undefined,
              },
            },
            nextType
          );
        })
      );
    },
    [defaultEdgeType, markDirty]
  );

  const deleteEdge = useCallback(
    (edgeId) => {
      if (!edgeId) return;
      markDirty();
      setEdges((current) => current.filter((edge) => edge.id !== edgeId));
      setSelectedEdgeId((curr) => (curr === edgeId ? null : curr));
    },
    [markDirty]
  );

  const applyEdgeTypeToAll = useCallback(
    (edgeType) => {
      const targetType = edgeType || defaultEdgeType;
      setDefaultEdgeType(targetType);
      if (edgesRef.current.length === 0) {
        showToast("New connections will use this line style.", "info");
        return;
      }
      markDirty();
      setEdges((current) =>
        current.map((edge) => withArrowMarker({ ...edge, type: targetType }, targetType))
      );
      showToast("Applied line style to all connections.", "success");
    },
    [defaultEdgeType, markDirty, showToast]
  );

  const addPage = useCallback(
    ({
      title = "New Page",
      purpose = "",
      notes = "",
      status = "planned",
      parentId = null,
    } = {}) => {
      const newId = createPageId("page");
      const effectiveParentId = parentId || selectedNodeId || null;

      markDirty();
      setNodes((current) => {
        const position = getChildNodePosition(current, effectiveParentId);
        const newNode = {
          id: newId,
          type: "pageNode",
          position,
          data: { title, purpose, notes, status },
        };
        return [...current, newNode];
      });

      if (effectiveParentId) {
        setEdges((current) => [
          ...current,
          withArrowMarker(
            {
              id: `edge-${effectiveParentId}-${newId}`,
              source: effectiveParentId,
              target: newId,
              type: defaultEdgeType,
              label: "",
              data: { color: DEFAULT_EDGE_COLOR, dashed: false },
            },
            defaultEdgeType
          ),
        ]);
      }

      setSelectedEdgeId(null);
      setSelectedNodeId(newId);
      return newId;
    },
    [defaultEdgeType, markDirty, selectedNodeId]
  );

  const updatePage = useCallback(
    (nodeId, patch) => {
      if (!nodeId || !patch) return;
      markDirty();
      setNodes((current) =>
        current.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  ...patch,
                },
              }
            : node
        )
      );
    },
    [markDirty]
  );

  const deletePage = useCallback(
    (nodeId) => {
      if (!nodeId) return;
      markDirty();
      setNodes((current) => current.filter((n) => n.id !== nodeId));
      setEdges((current) =>
        current.filter((e) => e.source !== nodeId && e.target !== nodeId)
      );
      setSelectedNodeId((current) => (current === nodeId ? null : current));
    },
    [markDirty]
  );

  const replaceSitemap = useCallback(
    (newNodes, newEdges) => {
      markDirty();
      const incomingPages = Array.isArray(newNodes) ? newNodes : [];
      const incomingPageIds = new Set(incomingPages.map((n) => n.id));
      const preservedShapes = latestDataRef.current.nodes.filter(isShapeNode);
      const shapeIds = new Set(preservedShapes.map((n) => n.id));

      setNodes([...incomingPages, ...preservedShapes]);
      setEdges((currentEdges) => {
        const preservedShapeEdges = currentEdges.filter(
          (e) =>
            shapeIds.has(e.source) &&
            (shapeIds.has(e.target) || incomingPageIds.has(e.target))
        );
        const normalizedNew = Array.isArray(newEdges)
          ? newEdges.map((edge) => withArrowMarker(edge, defaultEdgeType))
          : [];
        return [...normalizedNew, ...preservedShapeEdges];
      });
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      setFitViewToken((t) => t + 1);
    },
    [defaultEdgeType, markDirty]
  );

  // Freehand drawings mutations with Undo/Redo history
  const commitDrawings = useCallback(
    (nextDrawings) => {
      const prevSnapshot = drawingsRef.current;
      const updatedPast = [...historyPastRef.current, prevSnapshot];
      const nextPast =
        updatedPast.length > MAX_DRAWING_HISTORY
          ? updatedPast.slice(updatedPast.length - MAX_DRAWING_HISTORY)
          : updatedPast;

      historyPastRef.current = nextPast;
      historyFutureRef.current = [];
      drawingsRef.current = nextDrawings;

      markDirty();
      setHistoryPast(nextPast);
      setHistoryFuture([]);
      setDrawings(nextDrawings);
    },
    [markDirty]
  );

  const addStroke = useCallback(
    (stroke) => {
      if (!stroke || !Array.isArray(stroke.points) || stroke.points.length === 0) {
        return;
      }
      commitDrawings([...drawingsRef.current, stroke]);
    },
    [commitDrawings]
  );

  const undoDrawing = useCallback(() => {
    const past = historyPastRef.current;
    if (past.length === 0) return;

    const previous = past[past.length - 1];
    const nextPast = past.slice(0, -1);
    const nextFuture = [drawingsRef.current, ...historyFutureRef.current];

    historyPastRef.current = nextPast;
    historyFutureRef.current = nextFuture;
    drawingsRef.current = previous;

    markDirty();
    setHistoryPast(nextPast);
    setHistoryFuture(nextFuture);
    setDrawings(previous);
    showToast("Undid drawing change.", "info");
  }, [markDirty, showToast]);

  const redoDrawing = useCallback(() => {
    const future = historyFutureRef.current;
    if (future.length === 0) return;

    const next = future[0];
    const nextFuture = future.slice(1);
    const nextPast = [...historyPastRef.current, drawingsRef.current];

    historyPastRef.current = nextPast;
    historyFutureRef.current = nextFuture;
    drawingsRef.current = next;

    markDirty();
    setHistoryPast(nextPast);
    setHistoryFuture(nextFuture);
    setDrawings(next);
    showToast("Redid drawing change.", "info");
  }, [markDirty, showToast]);

  const clearDrawings = useCallback(() => {
    if (drawingsRef.current.length === 0) return;
    commitDrawings([]);
    showToast("Cleared all drawings.", "info");
  }, [commitDrawings, showToast]);

  // Shape node & selection helpers
  const selectShapeTool = useCallback((shapeKey) => {
    setActiveShapeTool(shapeKey || null);
    if (shapeKey) {
      setDrawMode(false);
      setSelectedEdgeId(null);
      setSelectedNodeId(null);
      setNodes((current) =>
        current.map((n) => (n.selected ? { ...n, selected: false } : n))
      );
    }
  }, []);

  const cancelShapeTool = useCallback(() => {
    setActiveShapeTool(null);
  }, []);

  const toggleSnapToGrid = useCallback(() => {
    setSnapToGrid((prev) => {
      const next = !prev;
      showToast(next ? "Snap to grid enabled (15px)." : "Snap to grid disabled.", "info");
      return next;
    });
  }, [showToast]);

  const addShape = useCallback(
    ({ shape, x, y, width, height }) => {
      const currentNodes = latestDataRef.current.nodes;
      const maxZ = currentNodes.reduce(
        (max, n) => Math.max(max, typeof n.zIndex === "number" ? n.zIndex : 1),
        1
      );
      const newNode = createShapeNode({
        shape,
        x,
        y,
        width,
        height,
        zIndex: maxZ + 1,
      });

      markDirty();
      setNodes((current) => [
        ...current.map((n) => (n.selected ? { ...n, selected: false } : n)),
        newNode,
      ]);
      setSelectedEdgeId(null);
      setSelectedNodeId(newNode.id);
      setActiveShapeTool(null);
      return newNode.id;
    },
    [markDirty]
  );

  const updateShape = useCallback(
    (nodeId, patch) => {
      if (!nodeId || !patch) return;
      markDirty();
      setNodes((current) =>
        current.map((node) => {
          if (node.id !== nodeId || !isShapeNode(node)) return node;
          return {
            ...node,
            data: {
              ...node.data,
              ...patch,
            },
          };
        })
      );
    },
    [markDirty]
  );

  const bringToFront = useCallback(
    (nodeId) => {
      if (!nodeId) return;
      markDirty();
      setNodes((current) => {
        const maxZ = current.reduce(
          (max, n) => Math.max(max, typeof n.zIndex === "number" ? n.zIndex : 0),
          0
        );
        return current.map((n) =>
          n.id === nodeId ? { ...n, zIndex: maxZ + 1 } : n
        );
      });
      showToast("Brought to front.", "info");
    },
    [markDirty, showToast]
  );

  const sendToBack = useCallback(
    (nodeId) => {
      if (!nodeId) return;
      markDirty();
      setNodes((current) => {
        const minZ = current.reduce(
          (min, n) => Math.min(min, typeof n.zIndex === "number" ? n.zIndex : 0),
          0
        );
        return current.map((n) =>
          n.id === nodeId ? { ...n, zIndex: minZ - 1 } : n
        );
      });
      showToast("Sent to back.", "info");
    },
    [markDirty, showToast]
  );

  const duplicateSelectedNodes = useCallback(
    (targetId = null) => {
      const currentNodes = latestDataRef.current.nodes;
      const targets = targetId
        ? currentNodes.filter((n) => n.id === targetId)
        : currentNodes.filter((n) => n.selected || n.id === selectedNodeId);

      if (targets.length === 0) return;

      let maxZ = currentNodes.reduce(
        (max, n) => Math.max(max, typeof n.zIndex === "number" ? n.zIndex : 0),
        0
      );

      const clones = targets.map((node) => {
        maxZ += 1;
        const prefix = isShapeNode(node) ? "shape" : "page";
        return {
          ...node,
          id: createPageId(prefix),
          position: {
            x: Math.round(node.position.x + 24),
            y: Math.round(node.position.y + 24),
          },
          zIndex: maxZ,
          selected: true,
          data: { ...(node.data || {}) },
          style: node.style ? { ...node.style } : undefined,
        };
      });

      markDirty();
      setNodes((current) => [
        ...current.map((n) => (n.selected ? { ...n, selected: false } : n)),
        ...clones,
      ]);
      setSelectedEdgeId(null);
      setSelectedNodeId(clones.length === 1 ? clones[0].id : null);
      showToast(
        clones.length === 1 ? "Duplicated item." : `Duplicated ${clones.length} items.`,
        "info"
      );
    },
    [markDirty, selectedNodeId, showToast]
  );

  const deleteSelectedNodes = useCallback(() => {
    const currentNodes = latestDataRef.current.nodes;
    const toRemove = new Set(
      currentNodes
        .filter((n) => n.selected || n.id === selectedNodeId)
        .map((n) => n.id)
    );
    if (toRemove.size === 0) return;

    markDirty();
    setNodes((current) => current.filter((n) => !toRemove.has(n.id)));
    setEdges((current) =>
      current.filter((e) => !toRemove.has(e.source) && !toRemove.has(e.target))
    );
    setSelectedNodeId(null);
  }, [markDirty, selectedNodeId]);

  const nudgeSelectedNodes = useCallback(
    (dx, dy) => {
      if (!dx && !dy) return;
      const currentNodes = latestDataRef.current.nodes;
      const hasSelected = currentNodes.some(
        (n) => n.selected || n.id === selectedNodeId
      );
      if (!hasSelected) return;

      markDirty();
      setNodes((current) =>
        current.map((node) => {
          if (!node.selected && node.id !== selectedNodeId) return node;
          return {
            ...node,
            position: {
              x: Math.round(node.position.x + dx),
              y: Math.round(node.position.y + dy),
            },
          };
        })
      );
    },
    [markDirty, selectedNodeId]
  );

  const alignSelectedNodes = useCallback(
    (alignment) => {
      const currentNodes = latestDataRef.current.nodes;
      const selected = currentNodes.filter((n) => n.selected);
      if (selected.length < 2) return;

      const boxes = selected.map((n) => {
        const { width, height } = getNodeDimensions(n);
        return {
          id: n.id,
          left: n.position.x,
          right: n.position.x + width,
          centerX: n.position.x + width / 2,
          top: n.position.y,
          bottom: n.position.y + height,
          centerY: n.position.y + height / 2,
          width,
          height,
        };
      });

      const minLeft = Math.min(...boxes.map((b) => b.left));
      const maxRight = Math.max(...boxes.map((b) => b.right));
      const avgCenterX = (minLeft + maxRight) / 2;
      const minTop = Math.min(...boxes.map((b) => b.top));
      const maxBottom = Math.max(...boxes.map((b) => b.bottom));
      const avgCenterY = (minTop + maxBottom) / 2;

      const boxById = new Map(boxes.map((b) => [b.id, b]));

      markDirty();
      setNodes((current) =>
        current.map((node) => {
          const box = boxById.get(node.id);
          if (!box) return node;

          let nextX = node.position.x;
          let nextY = node.position.y;

          if (alignment === "left") nextX = minLeft;
          else if (alignment === "center") nextX = avgCenterX - box.width / 2;
          else if (alignment === "right") nextX = maxRight - box.width;
          else if (alignment === "top") nextY = minTop;
          else if (alignment === "middle") nextY = avgCenterY - box.height / 2;
          else if (alignment === "bottom") nextY = maxBottom - box.height;

          return {
            ...node,
            position: {
              x: Math.round(nextX),
              y: Math.round(nextY),
            },
          };
        })
      );
    },
    [markDirty]
  );

  const toggleDrawMode = useCallback(() => {
    setDrawMode((prev) => {
      const next = !prev;
      if (next) {
        setActiveShapeTool(null);
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setNodes((current) =>
          current.map((n) => (n.selected ? { ...n, selected: false } : n))
        );
      }
      return next;
    });
  }, []);

  const renameProject = useCallback(
    async (newName) => {
      if (!projectId) return { ok: false, error: "Missing project ID." };
      try {
        const response = await fetch(`/api/projects/${projectId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newName }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          return { ok: false, error: data.error || "Failed to rename project." };
        }
        setProject(data.project);
        return { ok: true, project: data.project };
      } catch (err) {
        return { ok: false, error: err.message || "Failed to rename project." };
      }
    },
    [projectId]
  );

  const saveNow = useCallback(() => {
    const latest = latestDataRef.current;
    return persistCanvas(latest.nodes, latest.edges, latest.drawings);
  }, [persistCanvas]);

  const requestFitView = useCallback(() => {
    setFitViewToken((t) => t + 1);
  }, []);

  const selectedNodes = useMemo(
    () => nodes.filter((node) => node.selected),
    [nodes]
  );

  const selectedNodeIds = useMemo(
    () => selectedNodes.map((node) => node.id),
    [selectedNodes]
  );

  const rawSelectedNode = useMemo(() => {
    if (selectedNodes.length === 1) return selectedNodes[0];
    if (selectedNodes.length > 1) return null;
    return nodes.find((node) => node.id === selectedNodeId) || null;
  }, [nodes, selectedNodeId, selectedNodes]);

  // Only return page nodes for selectedNode so Sidebar opens exclusively for page cards
  const selectedNode = useMemo(
    () => (rawSelectedNode && isPageNode(rawSelectedNode) ? rawSelectedNode : null),
    [rawSelectedNode]
  );

  const selectedShapeNode = useMemo(
    () => (rawSelectedNode && isShapeNode(rawSelectedNode) ? rawSelectedNode : null),
    [rawSelectedNode]
  );

  const selectedEdge = useMemo(
    () => edges.find((edge) => edge.id === selectedEdgeId) || null,
    [edges, selectedEdgeId]
  );

  const canUndo = historyPast.length > 0;
  const canRedo = historyFuture.length > 0;

  const value = useMemo(
    () => ({
      project,
      nodes,
      edges,
      drawings,
      selectedNodeId,
      selectedNodeIds,
      selectedNodes,
      selectedNode,
      selectedShapeNode,
      setSelectedNodeId,
      selectedEdgeId,
      selectedEdge,
      setSelectedEdgeId,
      defaultEdgeType,
      setDefaultEdgeType,
      applyEdgeTypeToAll,
      updateEdge,
      deleteEdge,
      activeShapeTool,
      selectShapeTool,
      cancelShapeTool,
      snapToGrid,
      toggleSnapToGrid,
      addShape,
      updateShape,
      bringToFront,
      sendToBack,
      duplicateSelectedNodes,
      deleteSelectedNodes,
      nudgeSelectedNodes,
      alignSelectedNodes,
      drawMode,
      setDrawMode,
      toggleDrawMode,
      drawTool,
      setDrawTool,
      penColor,
      setPenColor,
      strokeWidth,
      setStrokeWidth,
      addStroke,
      commitDrawings,
      undoDrawing,
      redoDrawing,
      clearDrawings,
      canUndo,
      canRedo,
      toast,
      showToast,
      dismissToast,
      loading,
      error,
      saveStatus,
      saveError,
      fitViewToken,
      requestFitView,
      fetchProject,
      onNodesChange,
      onEdgesChange,
      onConnect,
      addPage,
      updatePage,
      deletePage,
      replaceSitemap,
      renameProject,
      saveNow,
    }),
    [
      project,
      nodes,
      edges,
      drawings,
      selectedNodeId,
      selectedNodeIds,
      selectedNodes,
      selectedNode,
      selectedShapeNode,
      selectedEdgeId,
      selectedEdge,
      defaultEdgeType,
      applyEdgeTypeToAll,
      updateEdge,
      deleteEdge,
      activeShapeTool,
      selectShapeTool,
      cancelShapeTool,
      snapToGrid,
      toggleSnapToGrid,
      addShape,
      updateShape,
      bringToFront,
      sendToBack,
      duplicateSelectedNodes,
      deleteSelectedNodes,
      nudgeSelectedNodes,
      alignSelectedNodes,
      drawMode,
      toggleDrawMode,
      drawTool,
      penColor,
      strokeWidth,
      addStroke,
      commitDrawings,
      undoDrawing,
      redoDrawing,
      clearDrawings,
      canUndo,
      canRedo,
      toast,
      showToast,
      dismissToast,
      loading,
      error,
      saveStatus,
      saveError,
      fitViewToken,
      requestFitView,
      fetchProject,
      onNodesChange,
      onEdgesChange,
      onConnect,
      addPage,
      updatePage,
      deletePage,
      replaceSitemap,
      renameProject,
      saveNow,
    ]
  );

  return (
    <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
  );
}

export function useProject() {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    throw new Error("useProject must be used inside a ProjectProvider.");
  }
  return ctx;
}
