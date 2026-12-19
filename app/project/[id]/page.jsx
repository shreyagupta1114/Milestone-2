"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectProvider, useProject } from "@/context/ProjectContext";
import SitemapCanvas from "@/components/SitemapCanvas";
import Loader from "@/components/Loader";
import ErrorMessage from "@/components/ErrorMessage";
import Navbar from "@/components/Navbar";

function EditorContent() {
  const { loading, error, fetchProject } = useProject();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-surface">
        <Navbar />
        <Loader label="Loading your sitemap..." fullScreen />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-surface">
        <Navbar />
        <div className="mx-auto w-full max-w-xl px-4 py-16">
          <ErrorMessage
            title="Could not open project"
            message={error}
            onRetry={fetchProject}
          />
          <div className="mt-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <SitemapCanvas />;
}

export default function ProjectEditorPage({ params }) {
  const projectId = params?.id;

  return (
    <ProjectProvider projectId={projectId}>
      <EditorContent />
    </ProjectProvider>
  );
}
