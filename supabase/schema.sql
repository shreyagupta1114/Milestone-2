-- Run this SQL in the Supabase SQL Editor for your project.
-- SiteSketch accesses this table ONLY through server-side Next.js API routes
-- using the SUPABASE_SERVICE_ROLE_KEY.

create extension if not exists "pgcrypto";

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  nodes jsonb not null default '[]'::jsonb,
  edges jsonb not null default '[]'::jsonb,
  drawings jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- If you already created the projects table before freehand drawings were added,
-- run this migration statement instead:
alter table public.projects add column if not exists drawings jsonb not null default '[]'::jsonb;

-- Enforce case-insensitive unique project names at the database level
create unique index if not exists projects_name_lower_idx
  on public.projects (lower(name));

-- Disable RLS since access is performed strictly via server-side service role key
-- (Alternative: enable RLS and add a permissive policy for service_role)
alter table public.projects disable row level security;
