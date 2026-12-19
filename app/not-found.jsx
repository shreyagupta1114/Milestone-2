import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 text-center">
        <p className="text-sm font-semibold text-brand-600">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-muted max-w-sm">
          The page or project you are looking for does not exist or may have been
          deleted.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
        >
          Back to Dashboard
        </Link>
      </main>
    </div>
  );
}
