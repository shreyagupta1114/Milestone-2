"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactFlow, {
  Background,
  ConnectionMode,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import "@reactflow/node-resizer/dist/style.css";
import { toPng } from "html-to-image";
import { PenTool, Plus, Shapes, Sparkles } from "lucide-react";

import { useProject } from "@/context/ProjectContext";
import PageNode from "@/components/PageNode";
import ShapeNode from "@/components/ShapeNode";
import Toolbar from "@/components/Toolbar";
import Sidebar from "@/components/Sidebar";
import EdgeToolbar from "@/components/EdgeToolbar";
import ShapeToolbar from "@/components/ShapeToolbar";
import AlignToolbar from "@/components/AlignToolbar";
import ShapePlacementOverlay from "@/components/ShapePlacementOverlay";
import DrawingOverlay from "@/components/DrawingOverlay";
import Toast from "@/components/Toast";
import AiPanel from "@/components/AiPanel";
import Button from "@/components/Button";
import ErrorMessage from "@/components/ErrorMessage";
import { DEFAULT_EDGE_COLOR, serializeSitemap } from "@/lib/layout";
import {
  SNAP_GRID_SIZE,
  getShapeDefinition,
  isShapeNode,
} from "@/lib/shapes";
import { slugifyFilename } from "@/lib/validation";

// Declared outside component so React Flow never remounts custom nodes
const NODE_TYPES = {
  pageNode: PageNode,
  shapeNode: ShapeNode,
};

function isEditableTarget(target) {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("[contenteditable='true']"));
}

function CanvasInner() {
  const {
    project,
    nodes,
    edges,
    drawings,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNodeId,
    setSelectedEdgeId,
    defaultEdgeType,
    activeShapeTool,
    cancelShapeTool,
    addShape,
    snapToGrid,
    duplicateSelectedNodes,
    nudgeSelectedNodes,
    drawMode,
    setDrawMode,
    toggleDrawMode,
    undoDrawing,
    redoDrawing,
    toast,
    dismissToast,
    addPage,
    fitViewToken,
  } = useProject();

  const { fitView, screenToFlowPosition } = useReactFlow();
  const canvasWrapperRef = useRef(null);

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [exportError, setExportError] = useState("");
  const [isExportingPng, setIsExportingPng] = useState(false);

  const defaultEdgeOptions = useMemo(
    () => ({
      type: defaultEdgeType,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: DEFAULT_EDGE_COLOR,
        width: 18,
        height: 18,
      },
      style: {
        stroke: DEFAULT_EDGE_COLOR,
        strokeWidth: 2,
      },
    }),
    [defaultEdgeType]
  );

  // Trigger fitView whenever a project finishes loading, AI replaces sitemap, or Fit button is clicked
  useEffect(() => {
    if (fitViewToken === 0) return;
    const timer = setTimeout(() => {
      fitView({ padding: 0.25, duration: 300 });
    }, 60);
    return () => clearTimeout(timer);
  }, [fitViewToken, fitView]);

  // Global keyboard shortcuts:
  // D (draw mode), Esc (cancel shape / exit draw / deselect),
  // Ctrl+Z / Ctrl+Y (drawing undo/redo), Ctrl+D (duplicate), Arrows (nudge 1px, Shift=10px)
  useEffect(() => {
    function handleKeyDown(event) {
      if (aiModalOpen) return;
      if (isEditableTarget(event.target)) return;

      const key = event.key.toLowerCase();
      const mod = event.ctrlKey || event.metaKey;

      if (key === "escape") {
        if (activeShapeTool) {
          event.preventDefault();
          cancelShapeTool();
        } else if (drawMode) {
          event.preventDefault();
          setDrawMode(false);
        } else {
          setSelectedEdgeId(null);
          setSelectedNodeId(null);
        }
        return;
      }

      if (!mod && !event.altKey && key === "d") {
        event.preventDefault();
        toggleDrawMode();
        return;
      }

      if (mod && key === "d") {
        event.preventDefault();
        duplicateSelectedNodes();
        return;
      }

      if (mod && key === "z" && !event.shiftKey) {
        event.preventDefault();
        undoDrawing();
        return;
      }

      if (mod && (key === "y" || (key === "z" && event.shiftKey))) {
        event.preventDefault();
        redoDrawing();
        return;
      }

      if (!drawMode && !activeShapeTool && !mod) {
        const step = event.shiftKey ? 10 : 1;
        if (event.key === "ArrowUp") {
          event.preventDefault();
          nudgeSelectedNodes(0, -step);
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          nudgeSelectedNodes(0, step);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          nudgeSelectedNodes(-step, 0);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          nudgeSelectedNodes(step, 0);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    aiModalOpen,
    activeShapeTool,
    cancelShapeTool,
    drawMode,
    setDrawMode,
    setSelectedEdgeId,
    setSelectedNodeId,
    toggleDrawMode,
    duplicateSelectedNodes,
    nudgeSelectedNodes,
    undoDrawing,
    redoDrawing,
  ]);

  // Drag-and-drop support from ShapePalette onto the canvas
  const handleDragOver = useCallback((event) => {
    if (event.dataTransfer.types.includes("application/sitesketch-shape")) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    }
  }, []);

  const handleDrop = useCallback(
    (event) => {
      const shapeKey = event.dataTransfer.getData("application/sitesketch-shape");
      if (!shapeKey) return;
      event.preventDefault();

      const def = getShapeDefinition(shapeKey);
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addShape({
        shape: shapeKey,
        x: position.x - def.defaultWidth / 2,
        y: position.y - def.defaultHeight / 2,
        width: def.defaultWidth,
        height: def.defaultHeight,
      });
    },
    [addShape, screenToFlowPosition]
  );

  const handleExportJson = () => {
    setExportError("");
    const payload = {
      name: project?.name || "SiteSketch Project",
      exportedAt: new Date().toISOString(),
      pages: serializeSitemap(nodes, edges),
      nodes,
      edges,
      drawings,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slugifyFilename(project?.name)}-sitemap.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportPng = async () => {
    if (!canvasWrapperRef.current) return;
    if (nodes.length === 0 && drawings.length === 0) {
      setExportError("Add a page, shape, or drawing before exporting as PNG.");
      return;
    }

    setExportError("");
    setIsExportingPng(true);

    try {
      if (nodes.length > 0) {
        fitView({ padding: 0.25, duration: 0 });
        await new Promise((resolve) => setTimeout(resolve, 140));
      }

      const dataUrl = await toPng(canvasWrapperRef.current, {
        backgroundColor: "#f8fafc",
        pixelRatio: 2,
        filter: (node) => {
          const classList = node?.classList;
          if (!classList) return true;
          if (
            classList.contains("react-flow__controls") ||
            classList.contains("react-flow__minimap") ||
            classList.contains("react-flow__resize-control") ||
            classList.contains("export-exclude")
          ) {
            return false;
          }
          return true;
        },
      });

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${slugifyFilename(project?.name)}-sitemap.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      setExportError(
        err.message || "PNG export failed. Try exporting as JSON instead."
      );
    } finally {
      setIsExportingPng(false);
    }
  };

  const interactionLocked = drawMode || Boolean(activeShapeTool);
  const activeShapeDef = activeShapeTool
    ? getShapeDefinition(activeShapeTool)
    : null;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-surface">
      <Toolbar
        onOpenAiGenerate={() => setAiModalOpen(true)}
        onExportJson={handleExportJson}
        onExportPng={handleExportPng}
        isExportingPng={isExportingPng}
      />

      {exportError && (
        <div className="px-4 py-2 bg-white border-b border-rose-100">
          <ErrorMessage
            compact
            message={exportError}
            onDismiss={() => setExportError("")}
          />
        </div>
      )}

      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        {/* Main React Flow Canvas + Overlays */}
        <div
          ref={canvasWrapperRef}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className="relative flex-1 min-w-0 h-full"
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            defaultEdgeOptions={defaultEdgeOptions}
            connectionMode={ConnectionMode.Loose}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_event, node) => {
              if (interactionLocked) return;
              setSelectedEdgeId(null);
              setSelectedNodeId(node.id);
            }}
            onEdgeClick={(_event, edge) => {
              if (interactionLocked) return;
              setSelectedNodeId(null);
              setSelectedEdgeId(edge.id);
            }}
            onPaneClick={() => {
              if (interactionLocked) return;
              setSelectedNodeId(null);
              setSelectedEdgeId(null);
            }}
            nodesDraggable={!interactionLocked}
            nodesConnectable={!interactionLocked}
            elementsSelectable={!interactionLocked}
            panOnDrag={!interactionLocked}
            zoomOnScroll={!drawMode}
            zoomOnPinch={!drawMode}
            zoomOnDoubleClick={!interactionLocked}
            snapToGrid={snapToGrid}
            snapGrid={[SNAP_GRID_SIZE, SNAP_GRID_SIZE]}
            multiSelectionKeyCode={["Shift", "Control", "Meta"]}
            selectionKeyCode="Shift"
            deleteKeyCode={interactionLocked ? null : ["Backspace", "Delete"]}
            fitView
            fitViewOptions={{ padding: 0.25 }}
            minZoom={0.2}
            maxZoom={1.8}
          >
            <Background
              color={snapToGrid ? "#94a3b8" : "#cbd5e1"}
              gap={snapToGrid ? SNAP_GRID_SIZE : 20}
              size={snapToGrid ? 1.5 : 1.2}
            />
            <Controls className="export-exclude" />
            <MiniMap
              className="hidden sm:block export-exclude"
              nodeColor={(n) => {
                if (isShapeNode(n)) {
                  const fill = n?.data?.fill;
                  if (fill && fill !== "transparent") return fill;
                  return n?.data?.stroke || "#64748b";
                }
                const status = n?.data?.status;
                if (status === "built") return "#10b981";
                if (status === "designed") return "#f59e0b";
                return "#6366f1";
              }}
              maskColor="rgba(248, 250, 252, 0.72)"
            />
          </ReactFlow>

          {/* Aligned SVG freehand drawing overlay (included in PNG export) */}
          <DrawingOverlay />

          {/* Click-drag shape placement overlay */}
          <ShapePlacementOverlay />

          {/* Contextual floating toolbars */}
          <EdgeToolbar />
          <ShapeToolbar />
          <AlignToolbar />

          {/* On-canvas UX hint pill */}
          <div className="export-exclude pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 px-3 max-w-full">
            {drawMode ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-300 bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md whitespace-nowrap">
                <PenTool className="h-3.5 w-3.5" />
                <span>Draw mode: ON</span>
                <span className="hidden sm:inline font-normal text-brand-100">
                  · Esc to exit
                </span>
              </div>
            ) : activeShapeDef ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300 bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md whitespace-nowrap">
                <Shapes className="h-3.5 w-3.5" />
                <span>Place {activeShapeDef.label}: click &amp; drag</span>
                <span className="hidden sm:inline font-normal text-indigo-100">
                  · Shift for 1:1 · Esc to cancel
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-[11px] sm:text-xs font-medium text-slate-600 shadow-sm backdrop-blur-sm whitespace-nowrap">
                <span>Drag from a dot to connect pages</span>
                <span className="hidden md:inline text-slate-300">|</span>
                <span className="hidden md:inline text-slate-500">
                  Shift+drag to multi-select
                </span>
                <span className="hidden sm:inline text-slate-300">|</span>
                <span className="hidden sm:inline text-slate-500">
                  <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 border border-slate-200">
                    D
                  </kbd>{" "}
                  draw
                </span>
              </div>
            )}
          </div>

          {/* Empty canvas onboarding overlay */}
          {nodes.length === 0 && !drawMode && !activeShapeTool && (
            <div className="export-exclude pointer-events-none absolute inset-0 flex items-center justify-center p-6">
              <div className="pointer-events-auto max-w-md rounded-2xl border border-slate-200 bg-white/95 p-6 text-center shadow-card backdrop-blur-sm">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <Sparkles className="h-6 w-6" />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-ink">
                  Start your sitemap
                </h2>
                <p className="mt-1.5 text-sm text-muted">
                  Describe your website and let Gemini draft the whole tree, or
                  add your first page manually.
                </p>
                <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                  <Button
                    variant="ai"
                    onClick={() => setAiModalOpen(true)}
                    className="min-h-[40px]"
                  >
                    <Sparkles className="h-4 w-4" />
                    AI Generate
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => addPage({ title: "Home", status: "planned" })}
                    className="min-h-[40px]"
                  >
                    <Plus className="h-4 w-4" />
                    Add Home page
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Conditional Inspector Sidebar (page nodes only; desktop panel / mobile drawer) */}
        <Sidebar />
      </div>

      {/* Transient toast notifications */}
      <Toast toast={toast} onDismiss={dismissToast} />

      {/* AI Generate modal */}
      <AiPanel
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
      />
    </div>
  );
}

export default function SitemapCanvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}
