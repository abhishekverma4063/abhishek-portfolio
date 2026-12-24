-- =============================================================================
-- Abhishek Verma CyberDev Portfolio — Supabase PostgreSQL Schema
-- =============================================================================
-- Run this entire file in: Supabase Dashboard → SQL Editor → New Query → Run
--
-- Features:
--   • Dual-mode sync (slug/unique keys prevent duplicates on seed/re-seed)
--   • Soft delete lifecycle (`status`: 'active' | 'archived' | 'trashed')
--   • Visibility toggle (`is_visible`) & manual ordering (`sort_order`)
--   • Automatic `updated_at` trigger on every table
--   • `resumes` Storage bucket for versioned CV PDFs
-- =============================================================================

create extension if not exists "pgcrypto";

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. PROFILE (single row keyed by slug = 'primary')
-- -----------------------------------------------------------------------------
create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default 'primary',
  full_name text not null,
  initials text not null default 'AV',
  brand_name text not null default 'Abhishek Verma',
  headline text not null,
  tagline text not null,
  availability_badge text not null default '',
  location text not null default '',
  phone text not null default '',
  email text not null,
  avatar_url text not null default '/images/profile.jpg',
  github_username text not null default 'abhishekverma4063',
  github_url text not null default '',
  linkedin_url text not null default '',
  whatsapp_url text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'archived', 'trashed')),
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profile_updated_at on public.profile;
create trigger trg_profile_updated_at
  before update on public.profile
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. PROJECTS
-- -----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  category text not null default 'Full-Stack' check (category in ('Full-Stack', 'Backend', 'Real-Time', 'Frontend')),
  featured boolean not null default true,
  project_status text not null default 'Completed' check (project_status in ('Production', 'In Progress', 'Completed')),
  summary text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  metrics jsonb not null default '[]'::jsonb,
  stack jsonb not null default '[]'::jsonb,
  repo_url text,
  live_url text,
  status text not null default 'active' check (status in ('active', 'archived', 'trashed')),
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  deleted_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_projects_status_order on public.projects (status, sort_order asc, created_at asc);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. SKILLS
-- -----------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('backend', 'frontend', 'databases', 'devops', 'ai')),
  icon_key text not null default 'code',
  proficiency text not null default 'Core',
  status text not null default 'active' check (status in ('active', 'archived', 'trashed')),
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  deleted_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_skills_category_order on public.skills (category, status, sort_order asc);

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at
  before update on public.skills
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. EXPERIENCE
-- -----------------------------------------------------------------------------
create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  role text not null,
  company text not null,
  location text not null default '',
  period text not null default '',
  employment_type text not null default 'Full-Time',
  summary text not null default '',
  achievements jsonb not null default '[]'::jsonb,
  tech_stack jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'archived', 'trashed')),
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  deleted_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_experience_status_order on public.experience (status, sort_order asc);

drop trigger if exists trg_experience_updated_at on public.experience;
create trigger trg_experience_updated_at
  before update on public.experience
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. EDUCATION
-- -----------------------------------------------------------------------------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  degree text not null,
  institution text not null,
  location text not null default '',
  period text not null default '',
  gpa text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'archived', 'trashed')),
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  deleted_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_education_status_order on public.education (status, sort_order asc);

drop trigger if exists trg_education_updated_at on public.education;
create trigger trg_education_updated_at
  before update on public.education
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. CV FILES (Versioned Resume Metadata)
-- -----------------------------------------------------------------------------
create table if not exists public.cv_files (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  filename text not null,
  storage_path text not null,
  public_url text not null,
  size_bytes bigint not null default 0,
  is_active boolean not null default false,
  status text not null default 'active' check (status in ('active', 'archived', 'trashed')),
  sort_order integer not null default 0,
  deleted_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_cv_files_active on public.cv_files (is_active, status, created_at desc);

drop trigger if exists trg_cv_files_updated_at on public.cv_files;
create trigger trg_cv_files_updated_at
  before update on public.cv_files
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS)
-- Public read ONLY active + visible rows; all writes go through server-side
-- Next.js API routes authenticated via SUPABASE_SERVICE_ROLE_KEY + ADMIN_PASSCODE.
-- -----------------------------------------------------------------------------
alter table public.profile enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.experience enable row level security;
alter table public.education enable row level security;
alter table public.cv_files enable row level security;

drop policy if exists "public_read_profile" on public.profile;
create policy "public_read_profile" on public.profile
  for select using (status = 'active' and is_visible = true);

drop policy if exists "public_read_projects" on public.projects;
create policy "public_read_projects" on public.projects
  for select using (status = 'active' and is_visible = true);

drop policy if exists "public_read_skills" on public.skills;
create policy "public_read_skills" on public.skills
  for select using (status = 'active' and is_visible = true);

drop policy if exists "public_read_experience" on public.experience;
create policy "public_read_experience" on public.experience
  for select using (status = 'active' and is_visible = true);

drop policy if exists "public_read_education" on public.education;
create policy "public_read_education" on public.education
  for select using (status = 'active' and is_visible = true);

drop policy if exists "public_read_active_cv" on public.cv_files;
create policy "public_read_active_cv" on public.cv_files
  for select using (status = 'active' and is_active = true);

-- -----------------------------------------------------------------------------
-- 8. SUPABASE STORAGE BUCKET: `resumes`
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', true, 10485760, array['application/pdf'])
on conflict (id) do update
  set public = true,
      file_size_limit = 10485760,
      allowed_mime_types = array['application/pdf'];

drop policy if exists "public_read_resumes_bucket" on storage.objects;
create policy "public_read_resumes_bucket" on storage.objects
  for select using (bucket_id = 'resumes');
