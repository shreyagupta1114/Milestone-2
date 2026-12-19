import { NextResponse } from "next/server";
import { callGeminiJson, validatePagesArray } from "@/lib/gemini";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const description =
      typeof body?.description === "string" ? body.description.trim() : "";

    if (!description || description.length < 3) {
      return NextResponse.json(
        { error: "Please enter a website description (at least 3 characters)." },
        { status: 400 }
      );
    }

    if (description.length > 500) {
      return NextResponse.json(
        { error: "Description must be 500 characters or fewer." },
        { status: 400 }
      );
    }

    const prompt = `You are a senior UX information architect.
Create a clear, practical website sitemap for the following project description:
"${description}"

Return STRICT JSON ONLY (no markdown code fences, no explanations, no trailing commentary) matching this exact schema:
{
  "pages": [
    {
      "id": "home",
      "title": "Home",
      "purpose": "Short goal for this page",
      "parentId": null
    }
  ]
}

Rules:
- Generate between 6 and 9 realistic pages tailored to the website type.
- Exactly one root page with "parentId": null (usually "home").
- Every other page must set "parentId" to the "id" of an existing page in the array, creating a 2-to-3 level hierarchy.
- Use short, lowercase, URL-safe ids (letters, numbers, hyphens only).
- Keep titles concise (1-4 words) and each purpose under 12 words.`;

    const parsed = await callGeminiJson(prompt);
    const rawPages = Array.isArray(parsed) ? parsed : parsed?.pages;
    const pages = validatePagesArray(rawPages);

    return NextResponse.json({ pages }, { status: 200 });
  } catch (err) {
    console.error("[POST /api/generate] Error:", err);
    const status = err.status || 500;
    const message =
      err.status && err.message
        ? err.message
        : "Could not generate sitemap right now. Please try again.";
    return NextResponse.json({ error: message }, { status });
  }
}