import { NextResponse } from "next/server";
import { getSupabaseAdmin, isValidUuid } from "@/lib/supabase";
import { PROJECT_NAME_MAX, PROJECT_NAME_MIN } from "@/lib/validation";

export const dynamic = "force-dynamic";

function isMissingDrawingsColumnError(error) {
  const msg = String(error?.message || "").toLowerCase();
  return msg.includes("drawings") && (msg.includes("does not exist") || msg.includes("schema cache"));
}

export async function GET(_request, { params }) {
  const { id } = params || {};
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Invalid project ID format." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    let { data, error } = await supabase
      .from("projects")
      .select("id, name, nodes, edges, drawings, created_at")
      .eq("id", id)
      .maybeSingle();

    if (error && isMissingDrawingsColumnError(error)) {
      const fallback = await supabase
        .from("projects")
        .select("id, name, nodes, edges, created_at")
        .eq("id", id)
        .maybeSingle();
      data = fallback.data ? { ...fallback.data, drawings: [] } : null;
      error = fallback.error;
    }

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load project." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        project: {
          ...data,
          drawings: Array.isArray(data.drawings) ? data.drawings : [],
        },
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Server configuration error." },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  const { id } = params || {};
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Invalid project ID format." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const updates = {};
    const supabase = getSupabaseAdmin();

    if (body.name !== undefined) {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (!name) {
        return NextResponse.json(
          { error: "Project name is required." },
          { status: 400 }
        );
      }
      if (name.length < PROJECT_NAME_MIN || name.length > PROJECT_NAME_MAX) {
        return NextResponse.json(
          {
            error: `Project name must be between ${PROJECT_NAME_MIN} and ${PROJECT_NAME_MAX} characters.`,
          },
          { status: 400 }
        );
      }

      const { data: duplicates, error: dupError } = await supabase
        .from("projects")
        .select("id")
        .ilike("name", name)
        .neq("id", id)
        .limit(1);

      if (dupError) {
        return NextResponse.json(
          { error: dupError.message || "Failed to validate project name." },
          { status: 500 }
        );
      }

      if (duplicates && duplicates.length > 0) {
        return NextResponse.json(
          { error: "Another project already uses this name." },
          { status: 409 }
        );
      }

      updates.name = name;
    }

    if (body.nodes !== undefined) {
      if (!Array.isArray(body.nodes)) {
        return NextResponse.json(
          { error: "nodes must be an array." },
          { status: 400 }
        );
      }
      updates.nodes = body.nodes;
    }

    if (body.edges !== undefined) {
      if (!Array.isArray(body.edges)) {
        return NextResponse.json(
          { error: "edges must be an array." },
          { status: 400 }
        );
      }
      updates.edges = body.edges;
    }

    if (body.drawings !== undefined) {
      if (!Array.isArray(body.drawings)) {
        return NextResponse.json(
          { error: "drawings must be an array." },
          { status: 400 }
        );
      }
      updates.drawings = body.drawings;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided to update." },
        { status: 400 }
      );
    }

    let { data, error } = await supabase
      .from("projects")
      .update(updates)
      .eq("id", id)
      .select("id, name, nodes, edges, drawings, created_at")
      .maybeSingle();

    if (error && isMissingDrawingsColumnError(error)) {
      const updatesWithoutDrawings = { ...updates };
      delete updatesWithoutDrawings.drawings;

      if (Object.keys(updatesWithoutDrawings).length === 0) {
        return NextResponse.json(
          {
            error:
              "Database column 'drawings' is missing. Run the Supabase ALTER TABLE migration to save drawings.",
          },
          { status: 409 }
        );
      }

      const fallback = await supabase
        .from("projects")
        .update(updatesWithoutDrawings)
        .eq("id", id)
        .select("id, name, nodes, edges, created_at")
        .maybeSingle();
      data = fallback.data ? { ...fallback.data, drawings: [] } : null;
      error = fallback.error;
    }

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to update project." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        project: {
          ...data,
          drawings: Array.isArray(data.drawings) ? data.drawings : [],
        },
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Server configuration error." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  const { id } = params || {};
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Invalid project ID format." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to delete project." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true, id: data.id }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Server configuration error." },
      { status: 500 }
    );
  }
}
