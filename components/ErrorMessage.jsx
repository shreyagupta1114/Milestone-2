"use client";

import { AlertCircle, RotateCcw, X } from "lucide-react";

export default function ErrorMessage({
  title = "Something went wrong",
  message,
  onRetry,
  onDismiss,
  compact = false,
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`rounded-xl border border-rose-200 bg-rose-50 text-rose-900 ${
        compact ? "px-3 py-2.5 text-xs" : "p-4 text-sm"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle
          className={`shrink-0 text-rose-600 ${
            compact ? "h-4 w-4 mt-0.5" : "h-5 w-5 mt-0.5"
          }`}
        />
        <div className="flex-1 min-w-0">
          {!compact && <p className="font-semibold text-rose-950">{title}</p>}
          <p className={`${compact ? "" : "mt-0.5"} text-rose-800 break-words`}>
            {message}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-900 underline underline-offset-2"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Try again
            </button>
          )}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="shrink-0 rounded-lg p-1 text-rose-600 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
