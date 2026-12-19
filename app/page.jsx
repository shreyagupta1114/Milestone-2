import Link from "next/link";
import {
  ArrowRight,
  Download,
  GitBranch,
  LayoutTemplate,
  MousePointerClick,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Sitemap Generator",
    description:
      "Describe your website in plain English and Gemini creates a clean, connected page tree in seconds.",
  },
  {
    icon: MousePointerClick,
    title: "Interactive Visual Canvas",
    description:
      "Drag pages freely, connect hierarchies, and track progress with Planned, Designed, and Built statuses.",
  },
  {
    icon: LayoutTemplate,
    title: "Starter Templates",
    description:
      "Launch faster with ready-made blueprints for portfolios, e-commerce stores, blogs, and restaurants.",
  },
  {
    icon: Download,
    title: "Instant Export",
    description:
      "Download your finished sitemap as structured JSON for developers or as a crisp PNG for presentations.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-indigo-50/40 to-surface">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI-assisted sitemap planning
                </span>

                <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl leading-[1.1]">
                  Plan your website structure{" "}
                  <span className="text-brand-600">before you build.</span>
                </h1>

                <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed max-w-xl">
                  Beginners often end up with messy navigation and missing pages.
                  SiteSketch pairs a drag-and-drop sitemap canvas with Gemini AI
                  so students, freelancers, and small businesses never start from
                  a blank page.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
                  >
                    Start Planning Free
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/templates"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm sm:text-base font-semibold text-ink hover:bg-slate-50 transition-colors"
                  >
                    <LayoutTemplate className="h-4 w-4 text-brand-600" />
                    Browse Templates
                  </Link>
                </div>
              </div>

              {/* Stylized visual sitemap preview */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <GitBranch className="h-3 w-3" />
                    Auto-saved
                  </span>
                </div>

                {/* Mock tree */}
                <div className="mt-6 flex flex-col items-center">
                  <div className="w-48 rounded-xl border border-brand-300 bg-brand-50/70 p-3 text-center shadow-sm">
                    <p className="text-xs font-bold text-ink">Home</p>
                    <p className="text-[11px] text-muted mt-0.5">
                      Hero, highlights &amp; CTA
                    </p>
                  </div>

                  <div className="h-6 w-px bg-slate-300" />
                  <div className="w-4/5 border-t border-slate-300" />

                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 w-full mt-0">
                    {[
                      {
                        title: "Shop",
                        desc: "Catalog & filters",
                        status: "Built",
                        color: "bg-emerald-500",
                      },
                      {
                        title: "About",
                        desc: "Story & team",
                        status: "Designed",
                        color: "bg-amber-500",
                      },
                      {
                        title: "Contact",
                        desc: "Inquiry form",
                        status: "Planned",
                        color: "bg-slate-400",
                      },
                    ].map((card) => (
                      <div key={card.title} className="flex flex-col items-center">
                        <div className="h-5 w-px bg-slate-300" />
                        <div className="w-full rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3 text-center shadow-soft">
                          <div
                            className={`mx-auto mb-2 h-1 w-8 rounded-full ${card.color}`}
                          />
                          <p className="text-xs font-semibold text-ink">
                            {card.title}
                          </p>
                          <p className="hidden sm:block text-[10px] text-muted mt-0.5">
                            {card.desc}
                          </p>
                          <span className="mt-2 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold uppercase text-slate-600">
                            {card.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Everything you need to map a website clearly
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted">
              A focused, beginner-friendly workflow inspired by Octopus.do — upgraded
              with Gemini AI generation, gap suggestions, and live status tracking.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 text-xs text-muted">
          <p>SiteSketch — Visual Sitemap Builder powered by Next.js, Supabase &amp; Gemini.</p>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="hover:text-ink">
              Dashboard
            </Link>
            <Link href="/templates" className="hover:text-ink">
              Templates
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
