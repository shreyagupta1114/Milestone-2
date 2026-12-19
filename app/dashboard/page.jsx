"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FolderPlus, LayoutTemplate, Plus } from "lucide-react";

import Navbar from "@/components/Navbar";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import ProjectCard from "@/components/ProjectCard";
import Loader from "@/components/Loader";
import ErrorMessage from "@/components/ErrorMessage";
import {
  PROJECT_NAME_MAX,
  PROJECT_NAME_MIN,
  validateProjectName,
} from "@/lib/validation";

export default function DashboardPage() {
  const router = useRouter();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create modal state (controlled form)
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Rename modal state (controlled form)
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/projects", { cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Failed to load projects.");
      }
      setProjects(Array.isArray(data.projects) ? data.projects : []);
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const existingNames = projects.map((p) => p.name);

  // Create project handler
  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    const validationMsg = validateProjectName(createName, existingNames);
    if (validationMsg) {
      setCreateError(validationMsg);
      return;
    }

    setCreateError("");
    setIsCreating(true);
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createName.trim(),
          nodes: [
            {
              id: "home",
              type: "pageNode",
              position: { x: 0, y: 0 },
              data: {
                title: "Home",
                purpose: "Main entry page introducing the website.",
                notes: "",
                status: "planned",
              },
            },
          ],
          edges: [],
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setCreateError(data.error || "Failed to create project.");
        return;
      }

      setCreateOpen(false);
      setCreateName("");
      setProjects((prev) => [data.project, ...prev]);
      router.push(`/project/${data.project.id}`);
    } catch (err) {
      setCreateError(err.message || "Unable to create project.");
    } finally {
      setIsCreating(false);
    }
  };

  // Rename project handler
  const openRenameModal = (project) => {
    setRenameTarget(project);
    setRenameValue(project.name || "");
    setRenameError("");
  };

  const handleRenameSubmit = async (event) => {
    event.preventDefault();
    if (!renameTarget) return;

    const validationMsg = validateProjectName(
      renameValue,
      existingNames,
      renameTarget.name
    );
    if (validationMsg) {
      setRenameError(validationMsg);
      return;
    }

    setRenameError("");
    setIsRenaming(true);
    try {
      const response = await fetch(`/api/projects/${renameTarget.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: renameValue.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setRenameError(data.error || "Failed to rename project.");
        return;
      }

      setProjects((prev) =>
        prev.map((p) => (p.id === renameTarget.id ? data.project : p))
      );
      setRenameTarget(null);
      setRenameValue("");
    } catch (err) {
      setRenameError(err.message || "Unable to rename project.");
    } finally {
      setIsRenaming(false);
    }
  };

  // Delete project handler
  const openDeleteModal = (project) => {
    setDeleteTarget(project);
    setDeleteError("");
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError("");
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/projects/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setDeleteError(data.error || "Failed to delete project.");
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err.message || "Unable to delete project.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar
        rightSlot={
          <Button
            onClick={() => {
              setCreateName("");
              setCreateError("");
              setCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        }
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Your Sitemaps
            </h1>
            <p className="mt-1 text-sm text-muted">
              Manage all your website planning projects in one place.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/templates"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50 transition-colors"
            >
              <LayoutTemplate className="h-4 w-4 text-brand-600" />
              Use a Template
            </Link>
            <Button
              onClick={() => {
                setCreateName("");
                setCreateError("");
                setCreateOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Create Project
            </Button>
          </div>
        </div>

        {/* Content states */}
        <div className="mt-8">
          {loading && <Loader label="Loading your projects..." fullScreen />}

          {!loading && error && (
            <ErrorMessage
              title="Could not load projects"
              message={error}
              onRetry={loadProjects}
            />
          )}

          {!loading && !error && projects.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-soft">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <FolderPlus className="h-7 w-7" />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-ink">
                No projects yet
              </h2>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted">
                Create your first sitemap from scratch, let AI draft it, or pick
                one of our ready-made templates.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button
                  onClick={() => {
                    setCreateName("");
                    setCreateError("");
                    setCreateOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Create your first project
                </Button>
                <Link
                  href="/templates"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50"
                >
                  <LayoutTemplate className="h-4 w-4 text-brand-600" />
                  Browse templates
                </Link>
              </div>
            </div>
          )}

          {!loading && !error && projects.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onRename={openRenameModal}
                  onDelete={openDeleteModal}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Create Project Modal (Controlled Form + Validation) */}
      <Modal
        isOpen={createOpen}
        onClose={() => !isCreating && setCreateOpen(false)}
        title="Create New Project"
        description="Give your sitemap a short, memorable name."
      >
        <form onSubmit={handleCreateSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="create-project-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Project name
            </label>
            <input
              id="create-project-name"
              type="text"
              autoFocus
              value={createName}
              onChange={(e) => {
                const next = e.target.value;
                setCreateName(next);
                if (createError) {
                  setCreateError(validateProjectName(next, existingNames));
                }
              }}
              placeholder="e.g., Campus Bookstore"
              aria-invalid={Boolean(createError)}
              aria-describedby={createError ? "create-name-error" : "create-name-hint"}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                createError
                  ? "border-rose-400 focus:ring-rose-200"
                  : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
              }`}
            />
            {createError ? (
              <p
                id="create-name-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {createError}
              </p>
            ) : (
              <p id="create-name-hint" className="mt-1.5 text-xs text-slate-500">
                {PROJECT_NAME_MIN}–{PROJECT_NAME_MAX} characters, must be unique.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              disabled={isCreating}
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={isCreating}>
              Create Project
            </Button>
          </div>
        </form>
      </Modal>

      {/* Rename Project Modal */}
      <Modal
        isOpen={Boolean(renameTarget)}
        onClose={() => !isRenaming && setRenameTarget(null)}
        title="Rename Project"
        description="Update the display name for this sitemap."
      >
        <form onSubmit={handleRenameSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="rename-project-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              New project name
            </label>
            <input
              id="rename-project-name"
              type="text"
              autoFocus
              value={renameValue}
              onChange={(e) => {
                const next = e.target.value;
                setRenameValue(next);
                if (renameError) {
                  setRenameError(
                    validateProjectName(next, existingNames, renameTarget?.name)
                  );
                }
              }}
              aria-invalid={Boolean(renameError)}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 ${
                renameError
                  ? "border-rose-400 focus:ring-rose-200"
                  : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
              }`}
            />
            {renameError && (
              <p
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {renameError}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              disabled={isRenaming}
              onClick={() => setRenameTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={isRenaming}>
              Save Name
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !isDeleting && setDeleteTarget(null)}
        title="Delete Project?"
        description={`This will permanently remove "${deleteTarget?.name || ""}" and all of its pages. This action cannot be undone.`}
      >
        <div className="space-y-4">
          {deleteError && <ErrorMessage compact message={deleteError} />}
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              disabled={isDeleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={isDeleting}
              onClick={handleConfirmDelete}
            >
              Delete Project
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
