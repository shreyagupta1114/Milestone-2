# SiteSketch — AI-Assisted Visual Sitemap Builder

SiteSketch is a full-stack Next.js web app that helps students, freelancers, and small-business owners plan a website's structure visually before writing code or designing screens.

## Problem Statement

Beginners often start building websites without planning navigation and content hierarchy first. This leads to cluttered menus, missing essential pages (like FAQ, Checkout, or Privacy), and expensive rework later. **SiteSketch** solves this by pairing an interactive drag-and-drop sitemap canvas with **Google Gemini AI** so nobody has to start from a blank page.

---

## Features

- **Landing page (`/`)** — Clear overview, feature cards, and preview of a visual sitemap tree.
- **Project Dashboard (`/dashboard`)** — Responsive grid of `ProjectCard` components with create, rename, and delete modals, inline validation, empty state, loading state, and error handling with retry.
- **Interactive Sitemap Editor (`/project/[id]`)** — Powered by **React Flow**. Add pages, drag nodes, connect parent-child hierarchies from any of the 4 visible node handles (top/bottom/left/right) with arrowheads (`MarkerType.ArrowClosed`), pick line styles (Smooth, Straight, Step, plus Apply to all), click edges to edit labels/color/dashed/delete, block duplicates & self-connections with toasts, zoom/pan, minimap, and auto-fit view.
- **Freehand Drawing & Annotation Tool** — Toggle **Draw** mode (`D`) to sketch directly on the canvas with mouse or touch (pointer events). Includes pen colors, stroke widths, eraser, Undo/Redo (`Ctrl+Z` / `Ctrl+Y`), Clear drawings, and an SVG overlay aligned to pan/zoom that persists in Supabase and exports inside PNG downloads.
- **Diagram Shapes, Sticky Notes & Arrows** — Open the **Shapes** palette (popover on desktop, bottom sheet on mobile) to place 15 resizable SVG shapes (Rectangle, Square, Rounded rectangle, Circle, Ellipse, Diamond, Triangle, Star, Hexagon, Sticky note, Text box, Line, Arrow, Double arrow, Curved arrow) by click-drag (`Shift` locks 1:1 ratio) or drag-and-drop. Includes double-click inline text editing, full Format panel (fill/stroke/text colors, opacity, corner radius, dashed/dotted, `-15°`/`+15°` rotate, z-order, optional connector handles, duplicate, delete), multi-select alignment toolbar, and optional 15 px snap-to-grid. Stored inside `nodes` with **zero database schema changes**.
- **Page Inspector Sidebar** — Click any node to edit its **title**, **purpose**, **content notes**, and **status** (`Planned` / `Designed` / `Built`). Renders as a side panel on desktop and a bottom drawer on mobile.
- **Debounced Autosave** — Changes to nodes and edges automatically save to Supabase via `PUT /api/projects/[id]` after 800 ms.
- **AI Sitemap Generator (`/api/generate`)** — Type a plain-English description (e.g., *"online bookstore"*) and Gemini returns strict JSON that is safely parsed, validated, laid out in a clean tree automatically, and loaded onto the canvas.
- **Starter Templates (`/templates`)** — 4 prebuilt templates (*Creative Portfolio*, *E-Commerce Store*, *Editorial Blog*, *Local Restaurant*) stored locally in `data/templates.json`. Clicking **Use template** creates a new saved project immediately.
- **Export** — Download your sitemap as structured **JSON** or as a high-resolution **PNG** (`html-to-image`).

---

## Existing Solution (Octopus.do) vs. SiteSketch Improvements

| Aspect | Octopus.do | SiteSketch (My Improvements) |
| --- | --- | --- |
| **Starting a sitemap** | Users begin from a blank canvas or rigid template unless upgrading. | Built-in **Gemini AI Generator** creates a tailored, connected hierarchy from a one-sentence description. |
| **Build tracking** | Focuses mainly on wireframe blocks & SEO tags. | Lightweight **Planned / Designed / Built** status bar and dashboard progress meter per project. |
| **Mobile usability** | Desktop-heavy canvas interface. | Responsive layout with a **mobile bottom drawer** for editing selected pages on phones. |
| **Tech ownership & cost** | Proprietary SaaS with gated exports/projects. | Open, self-hostable Next.js + Supabase stack with free JSON & PNG exports. |

---

## Tech Stack

- **Framework:** Next.js 14 (App Router, JavaScript, JSX)
- **UI & Styling:** Tailwind CSS (responsive Flexbox + Grid) + `lucide-react`
- **State Management:** React Context API (`ProjectContext` + `useProject()` hook) + React Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`, `useRef`)
- **Canvas:** `reactflow` (v11)
- **Database:** Supabase (PostgreSQL), accessed **strictly** inside Next.js API routes
- **AI:** Google Gemini REST API (`generateContent`), called **strictly** from server-side API routes
- **Export:** `html-to-image` (PNG) + native Blob download (JSON)

---

## Project Structure

```text
octopus/
├── app/
│   ├── api/
│   │   ├── generate/route.js         # POST: Gemini AI full sitemap generator
│   │   └── projects/
│   │       ├── route.js              # GET list, POST create
│   │       └── [id]/route.js         # GET one, PUT update, DELETE remove
│   ├── dashboard/page.jsx            # Project list + CRUD modals + validation
│   ├── project/[id]/page.jsx         # Editor wrapped in ProjectProvider
│   ├── templates/page.jsx            # 4 starter templates
│   ├── globals.css                   # Tailwind + React Flow theme polish
│   ├── layout.jsx                    # Root layout & Inter font
│   ├── not-found.jsx                 # 404 page
│   └── page.jsx                      # Landing page
├── components/
│   ├── AiPanel.jsx                   # AI Sitemap Generator modal
│   ├── AlignToolbar.jsx              # Multi-select alignment toolbar (L/C/R/T/M/B)
│   ├── Button.jsx                    # Reusable button variants + loading spinner
│   ├── DrawingOverlay.jsx            # Viewport-aligned SVG freehand drawing/eraser layer
│   ├── EdgeToolbar.jsx               # Floating toolbar for selected edge (label/color/dashed/delete)
│   ├── ErrorMessage.jsx              # Reusable error banner with retry/dismiss
│   ├── Loader.jsx                    # Reusable spinner component
│   ├── Modal.jsx                     # Accessible modal dialog
│   ├── Navbar.jsx                    # Responsive header with mobile menu
│   ├── PageNode.jsx                  # Custom React Flow node card (4 visible handles)
│   ├── ProjectCard.jsx               # Dashboard project card with progress bar
│   ├── ShapeNode.jsx                 # Resizable SVG shape/note/arrow node with inline text
│   ├── ShapePalette.jsx              # Shapes popover (desktop) / bottom sheet (mobile)
│   ├── ShapePlacementOverlay.jsx     # Click-drag placement preview with Shift 1:1 lock
│   ├── ShapeToolbar.jsx              # Floating format panel for selected shape
│   ├── Sidebar.jsx                   # Desktop sidebar / mobile bottom drawer
│   ├── SitemapCanvas.jsx             # React Flow canvas + shortcuts + hints + JSON/PNG export
│   ├── TemplateCard.jsx              # Reusable template card
│   ├── Toast.jsx                     # Accessible transient notification toast
│   └── Toolbar.jsx                   # Editor top bar + Shapes + Grid + line style + Draw + export
├── context/
│   └── ProjectContext.jsx            # Shared project/canvas state + autosave
├── data/
│   └── templates.json                # 4 local JSON sitemap templates
├── lib/
│   ├── gemini.js                     # Server-side Gemini fetch + JSON sanitizer
│   ├── layout.js                     # Tree auto-layout & page-only sitemap serializer
│   ├── shapes.js                     # 15-shape catalog, defaults & node helpers
│   ├── supabase.js                   # Server-side Supabase admin client
│   └── validation.js                 # Name validation + date/filename helpers
├── supabase/
│   └── schema.sql                    # SQL table definition for Supabase
├── .env.example                      # Environment variable placeholders
├── .eslintrc.json
├── .gitignore
├── jsconfig.json
├── next.config.mjs
├── package.json
├── postcss.config.js
└── tailwind.config.js
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create your Supabase database table:**
   Open the **Supabase Dashboard → SQL Editor → New Query**, paste the contents of `supabase/schema.sql`, and click **Run**.

   ```sql
   create extension if not exists "pgcrypto";

   create table if not exists public.projects (
     id uuid primary key default gen_random_uuid(),
     name text not null,
     nodes jsonb not null default '[]'::jsonb,
     edges jsonb not null default '[]'::jsonb,
     drawings jsonb not null default '[]'::jsonb,
     created_at timestamptz not null default now()
   );

   -- Existing databases migration (safe to re-run):
   alter table public.projects add column if not exists drawings jsonb not null default '[]'::jsonb;

   create unique index if not exists projects_name_lower_idx
     on public.projects (lower(name));

   alter table public.projects disable row level security;
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your real keys:
   ```bash
   cp .env.example .env.local
   ```

   | Variable | Where to find it | Used in |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL | `lib/supabase.js` (server only) |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → `service_role` key | `lib/supabase.js` (server only) |
   | `GEMINI_API_KEY` | Google AI Studio → Get API Key | `lib/gemini.js` (server only) |
   | `GEMINI_MODEL` | Optional; defaults to `gemini-2.5-flash` | `lib/gemini.js` (server only) |

   > Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` / `GEMINI_API_KEY` in client components.

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Verify production build:**
   ```bash
   npm run build
   ```

---

## Step-by-Step Vercel Deployment

1. Push this project folder to a GitHub repository (confirm `.env.local` is ignored by `.gitignore`).
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** and import your GitHub repository.
3. Keep the default **Next.js** framework preset (build command: `npm run build`).
4. Expand **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (optional, e.g. `gemini-2.5-flash`)
5. Click **Deploy**. Vercel will build and publish your live URL in ~1–2 minutes.
6. Verify `/dashboard`, create a project, run **AI Generate**, refresh the page to confirm Supabase persistence, and test **Export PNG/JSON**.

---

## Assignment Requirement Checklist

| Requirement | Where It Is Implemented |
| --- | --- |
| **App Router routing** (`/`, `/dashboard`, `/project/[id]`, `/templates`) | `app/page.jsx`, `app/dashboard/page.jsx`, `app/project/[id]/page.jsx`, `app/templates/page.jsx` |
| **Reusable components with props destructuring** | `Navbar`, `Button`, `Modal`, `ProjectCard`, `PageNode`, `Sidebar`, `Toolbar`, `Loader`, `ErrorMessage`, `TemplateCard` in `components/` |
| **Context API (`createContext` + `Provider` + `useProject()` hook)** | `context/ProjectContext.jsx` |
| **React Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`, `useRef`)** | `context/ProjectContext.jsx`, `app/dashboard/page.jsx`, `components/SitemapCanvas.jsx`, `components/AiPanel.jsx` |
| **Controlled forms & inline validation** (required, 3–40 chars, unique name) | `app/dashboard/page.jsx` + `lib/validation.js` + server check in `app/api/projects/route.js` & `[id]/route.js` |
| **Dynamic list rendering & conditional rendering** | `ProjectCard` grid in `app/dashboard/page.jsx`, `TemplateCard` grid in `app/templates/page.jsx`, conditional `Sidebar` in `components/Sidebar.jsx` |
| **Responsive Tailwind CSS (Flexbox + Grid, mobile & desktop)** | `components/Navbar.jsx`, `components/Sidebar.jsx` (bottom drawer on mobile), `app/page.jsx`, `app/dashboard/page.jsx`, `app/templates/page.jsx` |
| **REST CRUD API with validation & HTTP status codes** | `app/api/projects/route.js` (`GET`, `POST`), `app/api/projects/[id]/route.js` (`GET`, `PUT`, `DELETE`) |
| **Debounced autosave (`useEffect`)** | `context/ProjectContext.jsx` (persists `nodes`, `edges`, and `drawings`) |
| **Manual connection drawing & arrowheads** | `components/PageNode.jsx` (4 handles), `lib/layout.js` (`normalizeEdge`), `context/ProjectContext.jsx` (duplicate/self-connection blocking), `components/Toast.jsx` |
| **Edge styling & floating toolbar** | `components/EdgeToolbar.jsx` (label, color, dashed/solid, delete), `components/Toolbar.jsx` (Smooth/Straight/Step + Apply to all), `components/SitemapCanvas.jsx` |
| **Freehand drawing & annotation tool** | `components/DrawingOverlay.jsx` (pointer events, SVG viewport sync, eraser), `components/Toolbar.jsx` (Draw controls, Undo/Redo, Clear), `context/ProjectContext.jsx` (history + persistence), `supabase/schema.sql` (`drawings` column) |
| **Keyboard shortcuts & on-canvas UX hints** | `components/SitemapCanvas.jsx` (`D`, `Esc`, `Ctrl+Z`, `Ctrl+Y`, `Ctrl+D`, Arrow nudge `1px`/`10px`, hint badges, touch-friendly `min-h-[40px]` toolbar buttons) |
| **Shapes, sticky notes & arrow annotations** | `lib/shapes.js` (15 shapes), `components/ShapeNode.jsx` (`NodeResizer` + inline text + rotation + optional handles), `components/ShapePalette.jsx`, `components/ShapePlacementOverlay.jsx`, `components/ShapeToolbar.jsx` |
| **Multi-select alignment & snap-to-grid** | `components/AlignToolbar.jsx` (L/C/R/T/M/B), `components/Toolbar.jsx` (15 px grid toggle), `context/ProjectContext.jsx` (`alignSelectedNodes`, `duplicateSelectedNodes`, `nudgeSelectedNodes`) |
| **Loading, empty, and error states** | `components/Loader.jsx`, `components/ErrorMessage.jsx`, `app/dashboard/page.jsx`, `app/project/[id]/page.jsx`, `components/SitemapCanvas.jsx`, `components/AiPanel.jsx` |
| **AI feature (AI Generate + safe JSON parsing + retry/timeout)** | `lib/gemini.js`, `app/api/generate/route.js`, `lib/layout.js`, `components/AiPanel.jsx` |
| **Templates (4 local JSON blueprints)** | `data/templates.json`, `app/templates/page.jsx`, `components/TemplateCard.jsx` |
| **Export (JSON & PNG including drawings)** | `components/SitemapCanvas.jsx` + `components/Toolbar.jsx` |
| **Repo hygiene & secret safety** | `.env.example`, `.gitignore`, server-only `lib/supabase.js` & `lib/gemini.js` |
