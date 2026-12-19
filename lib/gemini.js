const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 20000;
const RETRY_DELAY_MS = 800;
const RETRYABLE_STATUSES = new Set([429, 503]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Strips markdown code fences (```json ... ```) and trims whitespace
 * before attempting JSON.parse.
 */
export function stripCodeFences(rawText) {
  if (typeof rawText !== "string") return "";
  let cleaned = rawText.trim();

  // Remove opening/closing ```json or ``` fences if present
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "");
  cleaned = cleaned.replace(/\s*```$/i, "");

  return cleaned.trim();
}

/**
 * Safely parses JSON from Gemini output, falling back to extracting the first
 * JSON object block if extra prose slipped through.
 */
export function safeParseJson(rawText) {
  const cleaned = stripCodeFences(rawText);
  if (!cleaned) {
    throw new Error("The AI returned an empty response. Please try again.");
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const slice = cleaned.slice(firstBrace, lastBrace + 1);
      return JSON.parse(slice);
    }
    throw new Error("The AI returned an unexpected format. Please try again.");
  }
}

/**
 * Calls Google Gemini REST API strictly from the server side.
 * - Timeout: 30s per attempt
 * - Retries once on timeout or HTTP 429/503 with a short delay
 * - Logs real Gemini error details to server console while returning friendly errors
 */
export async function callGeminiJson(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();

  if (!apiKey) {
    console.error("[Gemini] Missing GEMINI_API_KEY environment variable.");
    const err = new Error(
      "AI generation is not configured on the server yet. Please contact the administrator."
    );
    err.status = 500;
    throw err;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const maxAttempts = 2; // 1 initial attempt + 1 retry on timeout / 429 / 503

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 2048,
            responseMimeType: "application/json",
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const realMessage =
          data?.error?.message ||
          `Gemini API request failed with HTTP ${response.status}.`;
        console.error("[Gemini API Error]", {
          model,
          attempt,
          httpStatus: response.status,
          message: realMessage,
        });

        if (RETRYABLE_STATUSES.has(response.status) && attempt < maxAttempts) {
          await sleep(RETRY_DELAY_MS);
          continue;
        }

        const friendlyMessage =
          response.status === 429
            ? "The AI service is busy right now. Please wait a moment and try again."
            : response.status === 503
              ? "The AI service is temporarily unavailable. Please try again in a few seconds."
              : "Could not generate a sitemap right now. Please try again.";

        const err = new Error(friendlyMessage);
        err.status =
          response.status === 429 ? 429 : response.status === 503 ? 503 : 502;
        throw err;
      }

      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((part) => part?.text || "")
          .join("")
          .trim() || "";

      if (!text) {
        console.error("[Gemini API Error] Empty candidate content", {
          model,
          attempt,
          finishReason: data?.candidates?.[0]?.finishReason,
        });
        const err = new Error(
          "The AI didn't return any pages. Try rephrasing your website description."
        );
        err.status = 502;
        throw err;
      }

      return safeParseJson(text);
    } catch (err) {
      if (err?.name === "AbortError") {
        console.error("[Gemini API Error] Request timed out", {
          model,
          attempt,
          timeoutMs: REQUEST_TIMEOUT_MS,
        });

        if (attempt < maxAttempts) {
          await sleep(RETRY_DELAY_MS);
          continue;
        }

        const timeoutErr = new Error(
          "The AI request took too long. Please try again with a shorter description."
        );
        timeoutErr.status = 504;
        throw timeoutErr;
      }

      // Already converted friendly error (don't retry non-retryable API errors)
      if (err?.status) {
        throw err;
      }

      console.error("[Gemini API Error] Unexpected failure", {
        model,
        attempt,
        message: err?.message,
      });

      const fallbackErr = new Error(
        "Unable to reach the AI service right now. Please try again."
      );
      fallbackErr.status = 502;
      throw fallbackErr;
    } finally {
      clearTimeout(timer);
    }
  }
}

/**
 * Validates and normalizes an array of page objects returned by Gemini.
 */
export function validatePagesArray(rawPages) {
  if (!Array.isArray(rawPages) || rawPages.length === 0) {
    throw new Error("The AI response did not include a valid list of pages.");
  }

  const seenIds = new Set();
  const normalized = [];

  for (let i = 0; i < Math.min(rawPages.length, 24); i++) {
    const item = rawPages[i];
    if (!item || typeof item !== "object") continue;

    const title = typeof item.title === "string" ? item.title.trim() : "";
    if (!title) continue;

    let id =
      typeof item.id === "string" && item.id.trim()
        ? item.id
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-_]+/g, "-")
          .replace(/^-+|-+$/g, "")
        : `page-${i + 1}`;

    if (!id || seenIds.has(id)) {
      id = `page-${i + 1}`;
    }
    let suffix = 2;
    while (seenIds.has(id)) {
      id = `page-${i + 1}-${suffix++}`;
    }
    seenIds.add(id);

    const purpose =
      typeof item.purpose === "string" ? item.purpose.trim() : "";
    const parentId =
      typeof item.parentId === "string" && item.parentId.trim()
        ? item.parentId
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-_]+/g, "-")
          .replace(/^-+|-+$/g, "")
        : null;

    normalized.push({
      id,
      title: title.slice(0, 60),
      purpose: purpose.slice(0, 220),
      parentId: parentId === "null" ? null : parentId,
    });
  }

  if (normalized.length === 0) {
    throw new Error("The AI response contained no usable pages.");
  }

  // Ensure every parentId points to a real page in this list (otherwise root).
  const validIds = new Set(normalized.map((p) => p.id));
  for (const page of normalized) {
    if (
      page.parentId &&
      (!validIds.has(page.parentId) || page.parentId === page.id)
    ) {
      page.parentId = null;
    }
  }

  // Guarantee at least one root node.
  if (!normalized.some((p) => p.parentId === null)) {
    normalized[0].parentId = null;
  }

  return normalized;
}
