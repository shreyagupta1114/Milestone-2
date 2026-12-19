"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import Modal from "@/components/Modal";
import Button from "@/components/Button";
import ErrorMessage from "@/components/ErrorMessage";
import Loader from "@/components/Loader";
import { useProject } from "@/context/ProjectContext";
import { buildTreeLayout } from "@/lib/layout";
import { isPageNode } from "@/lib/shapes";

const EXAMPLE_PROMPTS = [
  "Online bookstore with reviews, wishlist, and author spotlights",
  "Photography studio offering weddings, portraits, and prints",
  "College coding club with events, projects, and member portal",
];

export default function AiPanel({ isOpen, onClose }) {
  const { nodes, replaceSitemap } = useProject();

  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleClose = () => {
    setFormError("");
    setApiError("");
    onClose?.();
  };

  const handleGenerate = async (event) => {
    event.preventDefault();
    const trimmed = description.trim();
    if (trimmed.length < 3) {
      setFormError("Please describe your website in at least 3 characters.");
      return;
    }

    setFormError("");
    setApiError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: trimmed }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate sitemap.");
      }

      const { nodes: newNodes, edges: newEdges } = buildTreeLayout(data.pages);
      replaceSitemap(newNodes, newEdges);
      setDescription("");
      handleClose();
    } catch (err) {
      setApiError(
        err.message || "Could not reach Gemini AI. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const pageNodes = nodes.filter(isPageNode);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="AI Sitemap Generator"
      description="Describe your website and Gemini will build a structured, editable sitemap tree."
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleGenerate} className="space-y-4">
        {apiError && (
          <ErrorMessage
            compact
            message={apiError}
            onDismiss={() => setApiError("")}
          />
        )}

        <div>
          <label
            htmlFor="ai-description"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            What kind of website are you planning?
          </label>
          <textarea
            id="ai-description"
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (formError) setFormError("");
            }}
            placeholder="e.g., An online bookstore with reviews, genre categories, wishlist, and checkout"
            disabled={isLoading}
            maxLength={500}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              formError
                ? "border-rose-400 focus:ring-rose-200"
                : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
            }`}
          />
          {formError && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">
              {formError}
            </p>
          )}
        </div>

        {/* Quick examples */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2">
            Try an example
          </p>
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLE_PROMPTS.map((example) => (
              <button
                key={example}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setDescription(example);
                  setFormError("");
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-brand-50 hover:border-brand-200 hover:text-brand-700 transition-colors"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {pageNodes.length > 0 && (
          <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
            Generating a new sitemap will replace the {pageNodes.length} page
            {pageNodes.length === 1 ? "" : "s"} currently on your canvas (shapes
            and annotations will stay).
          </p>
        )}

        {isLoading ? (
          <div className="py-4">
            <Loader label="Gemini is drafting your sitemap tree..." size="sm" />
          </div>
        ) : (
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" variant="ai">
              <Sparkles className="h-4 w-4" />
              Generate Sitemap
            </Button>
          </div>
        )}
      </form>
    </Modal>
  );
}
