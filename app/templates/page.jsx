"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import TemplateCard from "@/components/TemplateCard";
import ErrorMessage from "@/components/ErrorMessage";
import templatesData from "@/data/templates.json";
import { buildTreeLayout } from "@/lib/layout";

export default function TemplatesPage() {
  const router = useRouter();
  const [creatingId, setCreatingId] = useState(null);
  const [error, setError] = useState("");

  const handleUseTemplate = async (template) => {
    setError("");
    setCreatingId(template.id);

    try {
      const { nodes, edges } = buildTreeLayout(template.pages);

      // First try the clean template name; if taken (409), append a short number.
      const baseName = template.name.slice(0, 34).trim();
      let response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: baseName,
          nodes,
          edges,
        }),
      });

      if (response.status === 409) {
        const suffix = ` ${Math.floor(10 + Math.random() * 89)}`;
        const uniqueName = `${baseName.slice(0, 40 - suffix.length).trim()}${suffix}`;
        response = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: uniqueName,
            nodes,
            edges,
          }),
        });
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Failed to create project from template.");
      }

      router.push(`/project/${data.project.id}`);
    } catch (err) {
      setError(err.message || "Could not create project from template.");
      setCreatingId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="pb-6 border-b border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Starter Templates
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-muted max-w-2xl">
            Pick a proven website structure to kick off your project. Every
            template creates an editable sitemap you can customize or expand with
            Gemini AI.
          </p>
        </div>

        {error && (
          <div className="mt-6">
            <ErrorMessage
              title="Could not load template"
              message={error}
              onDismiss={() => setError("")}
            />
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {templatesData.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onUse={handleUseTemplate}
              isCreating={creatingId === template.id}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
