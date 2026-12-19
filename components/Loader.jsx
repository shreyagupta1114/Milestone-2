"use client";

export default function Loader({ label = "Loading...", size = "md", fullScreen = false }) {
  const spinnerSizes = {
    sm: "h-4 w-4 border-2",
    md: "h-8 w-8 border-[3px]",
    lg: "h-12 w-12 border-4",
  };

  const content = (
    <div
      className="flex flex-col items-center justify-center gap-3 text-slate-600"
      role="status"
      aria-live="polite"
    >
      <div
        className={`rounded-full border-brand-200 border-t-brand-600 animate-spin ${
          spinnerSizes[size] || spinnerSizes.md
        }`}
      />
      {label && <p className="text-sm font-medium">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-[60vh] w-full flex items-center justify-center p-6">
        {content}
      </div>
    );
  }

  return content;
}
