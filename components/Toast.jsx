"use client";

import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

const TONE_STYLES = {
  info: {
    wrap: "border-slate-200 bg-slate-900 text-white",
    icon: Info,
    iconColor: "text-indigo-300",
  },
  success: {
    wrap: "border-emerald-500/30 bg-emerald-950 text-emerald-50",
    icon: CheckCircle2,
    iconColor: "text-emerald-400",
  },
  warning: {
    wrap: "border-amber-400/40 bg-amber-950 text-amber-50",
    icon: AlertTriangle,
    iconColor: "text-amber-400",
  },
};

export default function Toast({ toast, onDismiss }) {
  if (!toast?.message) return null;

  const style = TONE_STYLES[toast.tone] || TONE_STYLES.info;
  const Icon = style.icon;

  return (
    <div
      className="export-exclude pointer-events-none fixed bottom-16 left-1/2 z-50 -translate-x-1/2 px-4 w-full max-w-sm flex justify-center"
      role="status"
      aria-live="polite"
    >
      <div
        className={`pointer-events-auto inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium shadow-lg ${style.wrap}`}
      >
        <Icon className={`h-4 w-4 shrink-0 ${style.iconColor}`} />
        <span className="leading-snug">{toast.message}</span>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="ml-1 rounded-md p-0.5 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
