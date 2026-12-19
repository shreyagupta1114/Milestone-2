import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { PROJECT_NAME_MAX, PROJECT_NAME_MIN } from "@/lib/validation";

export const dynamic = "force-dynamic";

function isMissingDrawingsColumnError(error) {
  const msg = String(error?.message || "").toLowerCase();
  return msg.includes("drawings") && (msg.includes("does not exist") || msg.includes("schema cache"));
}

export async function GET() {
  
  try {
    const supabase = getSupabaseAdmin();
    let { data, error } = await supabase
      .from("projects")
      .select("id, name, nodes, edges, drawings, created_at")
      .order("created_at", { ascending: false });

    // Tolerate databases where the drawings migration has not been run yet
    if (error && isMissingDrawingsColumnError(error)) {
      const fallback = await supabase
        .from("projects")
        .select("id, name, nodes, edges, created_at")
        .order("created_at", { ascending: false });
      data = (fallback.data || []).map((row) => ({ ...row, drawings: [] }));
      error = fallback.error;
    }

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to fetch projects." },
        { status: 500 }
      );
    }

    const projects = (data || []).map((row) => ({
      ...row,
      drawings: Array.isArray(row.drawings) ? row.drawings : [],
    }));

    return NextResponse.json({ projects }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Server configuration error." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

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

    const nodes = Array.isArray(body.nodes) ? body.nodes : [];
    const edges = Array.isArray(body.edges) ? body.edges : [];
    if (body.drawings !== undefined && !Array.isArray(body.drawings)) {
      return NextResponse.json(
        { error: "drawings must be an array." },
        { status: 400 }
      );
    }
    const drawings = Array.isArray(body.drawings) ? body.drawings : [];

    const supabase = getSupabaseAdmin();

    // Case-insensitive duplicate name check
    const { data: existing, error: lookupError } = await supabase
      .from("projects")
      .select("id, name")
      .ilike("name", name)
      .limit(1);

    if (lookupError) {
      return NextResponse.json(
        { error: lookupError.message || "Failed to validate project name." },
        { status: 500 }
      );
    }

    if (existing && existing.length > 0) {
      return NextResponse.json(
        { error: "A project with this name already exists." },
        { status: 409 }
      );
    }

    let { data, error } = await supabase
      .from("projects")
      .insert([{ name, nodes, edges, drawings }])
      .select("id, name, nodes, edges, drawings, created_at")
      .single();

    if (error && isMissingDrawingsColumnError(error)) {
      const fallback = await supabase
        .from("projects")
        .insert([{ name, nodes, edges }])
        .select("id, name, nodes, edges, created_at")
        .single();
      data = fallback.data ? { ...fallback.data, drawings: [] } : null;
      error = fallback.error;
    }

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to create project." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        project: {
          ...data,
          drawings: Array.isArray(data?.drawings) ? data.drawings : [],
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Server configuration error." },
      { status: 500 }
    );
  }
}
