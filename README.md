# SiteSketch

**Figure out your website's pages before you start building it.**

SiteSketch is a simple tool for sketching a website's structure. Tell it what kind of site you're making, and it drafts the pages for you. After that, you drag things around, connect them, and make the plan your own.


## The idea

Ever started a website and halfway through realised you forgot a Contact page, or that the menu makes no sense? That's what SiteSketch is for. It's meant for students, freelancers and small business owners who want a clear plan *before* they open a code editor or a design tool.

## What it can do

- **Draft a sitemap for you.** Type "online bookstore" and AI suggests the pages and how they fit together.
- **Let you rearrange everything.** Drag pages around and connect them with arrows. Click any arrow to label it or change its colour.
- **Keep notes on each page.** Write what the page is for, jot down content ideas, and mark it as Planned, Designed or Built.
- **Let you doodle.** Draw freehand, or drop in shapes, sticky notes and arrows. Press `D` to start drawing.
- **Give you a head start.** Pick a ready-made template: portfolio, online store, blog or restaurant.
- **Remember your work.** Your projects live on a dashboard where you can rename or delete them, and changes save automatically.
- **Let you share it.** Export your sitemap as an image (PNG) or a JSON file.
- **Work on your phone**, too.

## Made with

Next.js, React, Tailwind CSS, React Flow, Supabase and Google Gemini.

On the React side: hooks, Context API for shared state, validated forms, reusable components, routing, and REST APIs with loading and error handling.

## How it's different from Octopus

SiteSketch is inspired by [Octopus.do](https://octopus.do), but it takes its own approach:

| | Octopus.do | SiteSketch |
| --- | --- | --- |
| Getting started | Blank canvas or a template | AI drafts a sitemap from one sentence |
| Tracking progress | Focus on wireframes and SEO | Planned / Designed / Built status on every page |
| On a phone | Built mainly for desktop | Works on mobile, with a slide-up editor |
| Cost | Paid plans for more projects | Free to run yourself |

## Run it on your computer

1. **Install the packages**
   ```bash
   npm install
   ```
2. **Create the database table.** In Supabase, open the SQL Editor and run what's in `supabase/schema.sql`.
3. **Add your keys.** Copy `.env.example` to `.env.local` and fill it in:

   | Variable | Where to find it |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (the secret key) |
   | `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) |
   | `GEMINI_MODEL` | A current Gemini Flash model, e.g. `gemini-3.5-flash-lite` |

   > Don't share `.env.local`. It's already in `.gitignore`, and the keys are only used on the server.
4. **Start it**
   ```bash
   npm run dev
   ```
   Then open http://localhost:3000.
