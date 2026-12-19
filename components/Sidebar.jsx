"use client";

import { Plus, Trash2, X } from "lucide-react";
import { useProject } from "@/context/ProjectContext";
import Button from "@/components/Button";

const STATUS_OPTIONS = [
  { value: "planned", label: "Planned" },
  { value: "designed", label: "Designed" },
  { value: "built", label: "Built" },
];

export default function Sidebar() {
  const {
    selectedNode,
    setSelectedNodeId,
    updatePage,
    deletePage,
    addPage,
  } = useProject();

  // Conditional rendering: only show sidebar when a page node is selected
  if (!selectedNode || selectedNode.type === "shapeNode") return null;

  const { id, data = {} } = selectedNode;
  const { title = "", purpose = "", notes = "", status = "planned" } = data;

  const handleFieldChange = (field) => (event) => {
    updatePage(id, { [field]: event.target.value });
  };

  const handleDelete = () => {
    deletePage(id);
  };

  const handleAddChild = () => {
    addPage({ title: "Sub-page", parentId: id });
  };

  const formContent = (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
            Page Inspector
          </p>
          <h2 className="truncate text-base font-semibold text-ink">
            {title || "Untitled Page"}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setSelectedNodeId(null)}
          aria-label="Close page inspector"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Form body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <div>
          <label
            htmlFor="page-title"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Page title
          </label>
          <input
            id="page-title"
            type="text"
            value={title}
            onChange={handleFieldChange("title")}
            placeholder="e.g., Pricing"
            maxLength={60}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="page-status"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Status
          </label>
          <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Page status">
            {STATUS_OPTIONS.map((option) => {
              const active = status === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => updatePage(id, { status: option.value })}
                  className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="page-purpose"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Purpose
          </label>
          <textarea
            id="page-purpose"
            rows={2}
            value={purpose}
            onChange={handleFieldChange("purpose")}
            placeholder="What should visitors accomplish on this page?"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 resize-none"
          />
        </div>

        <div>
          <label
            htmlFor="page-notes"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Content notes
          </label>
          <textarea
            id="page-notes"
            rows={5}
            value={notes}
            onChange={handleFieldChange("notes")}
            placeholder="Outline sections, copy ideas, CTAs, forms, or media needed..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      </div>

      {/* Footer actions */}
      <div className="border-t border-slate-200 px-5 py-4 flex items-center gap-2 bg-slate-50/70">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleAddChild}
          className="flex-1"
        >
          <Plus className="h-4 w-4" />
          Add child page
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={handleDelete}
          aria-label="Delete page"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop right sidebar */}
      <aside
        className="hidden md:flex md:flex-col w-80 shrink-0 border-l border-slate-200 bg-white z-20"
        aria-label="Selected page editor"
      >
        {formContent}
      </aside>

      {/* Mobile bottom drawer / sheet */}
      <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
          onClick={() => setSelectedNodeId(null)}
        />
        <aside
          className="relative z-10 max-h-[82vh] w-full rounded-t-2xl bg-white shadow-2xl border-t border-slate-200 overflow-hidden flex flex-col"
          aria-label="Selected page editor"
        >
          <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-slate-300 shrink-0" />
          {formContent}
        </aside>
      </div>
    </>
  );
}
