export const PROJECT_NAME_MIN = 3;
export const PROJECT_NAME_MAX = 40;

/**
 * Validates a project name for create/rename forms.
 * Returns an inline error string, or "" when valid.
 */
export function validateProjectName(name, existingNames = [], ignoreName = "") {
  const trimmed = (name || "").trim();

  if (!trimmed) {
    return "Project name is required.";
  }

  if (trimmed.length < PROJECT_NAME_MIN) {
    return `Project name must be at least ${PROJECT_NAME_MIN} characters.`;
  }

  if (trimmed.length > PROJECT_NAME_MAX) {
    return `Project name must be ${PROJECT_NAME_MAX} characters or fewer.`;
  }

  const normalized = trimmed.toLowerCase();
  const normalizedIgnore = (ignoreName || "").trim().toLowerCase();

  const isDuplicate = existingNames.some((existing) => {
    const candidate = (existing || "").trim().toLowerCase();
    if (normalizedIgnore && candidate === normalizedIgnore) return false;
    return candidate === normalized;
  });

  if (isDuplicate) {
    return "A project with this name already exists.";
  }

  return "";
}

/**
 * Sanitizes a filename for sitemap JSON/PNG downloads.
 */
export function slugifyFilename(name) {
  return (
    (name || "sitemap")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "sitemap"
  );
}

/**
 * Formats an ISO timestamp into a concise readable date.
 */
export function formatDate(isoString) {
  if (!isoString) return "Recently";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Recently";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
