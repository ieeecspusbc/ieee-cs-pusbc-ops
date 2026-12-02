-- ============================================================================
-- IEEE CS PUSBC Operations Hub — Complete PostgreSQL Schema (Supabase Free)
-- Run this first in Supabase SQL Editor, followed by rls_policies.sql
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. ENUMS
do $$ begin
  create type public.chapter_role as enum (
    'chairperson',
    'vice_chair',
    'general_secretary',
    'treasurer',
    'graphics_designer',
    'social_media',
    'public_relations',
    'advisor',
    'volunteer'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.member_status as enum ('pending', 'active', 'alumni');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.priority_level as enum ('low', 'normal', 'urgent', 'critical');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.meeting_mode as enum ('google_meet', 'in_person', 'hybrid');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.meeting_status as enum ('scheduled', 'live', 'completed', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.rsvp_status as enum ('going', 'late', 'absent');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.event_category as enum ('bootcamp', 'workshop', 'seminar', 'competition', 'bpc_grant', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.event_status as enum ('planning', 'registration_open', 'ongoing', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.finance_type as enum ('income', 'expense');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.finance_status as enum ('pending_verify', 'verified', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum ('unpaid', 'partial', 'paid', 'waived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.creative_status as enum (
    'requested',
    'in_design',
    'in_review',
    'revision_needed',
    'approved',
    'published'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.issue_kind as enum ('task', 'issue', 'member_update');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.issue_status as enum ('open', 'in_progress', 'blocked', 'resolved');
exception when duplicate_object then null; end $$;

-- 2. PROFILES (Linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  role public.chapter_role not null default 'volunteer',
  requested_role public.chapter_role default 'volunteer',
  committee_year int not null default extract(year from now())::int,
  status public.member_status not null default 'pending',
  semester text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. MEETINGS & RSVPS
create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  scheduled_at timestamptz not null,
  mode public.meeting_mode not null default 'google_meet',
  meet_link text,
  location text,
  agenda jsonb not null default '[]'::jsonb,
  mom_markdown text default '',
  status public.meeting_status not null default 'scheduled',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.meeting_rsvps (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references public.meetings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rsvp_status public.rsvp_status not null default 'going',
  reason text,
  attended boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(meeting_id, user_id)
);

-- 4. COMMAND DIRECTIVES / NOTICES
create table if not exists public.directives (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  priority public.priority_level not null default 'normal',
  is_pinned boolean not null default false,
  target_roles text[] not null default array['all']::text[],
  linked_meeting_id uuid references public.meetings(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  acknowledged_by uuid[] not null default array[]::uuid[],
  created_at timestamptz not null default now()
);

-- 5. EVENTS & SESSIONS
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category public.event_category not null default 'workshop',
  status public.event_status not null default 'planning',
  description text default '',
  start_date date,
  end_date date,
  venue text,
  microsite_url text,
  form_url text,
  vtools_reported boolean not null default false,
  lead_id uuid references public.profiles(id) on delete set null,
  committee_year int not null default extract(year from now())::int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.event_sessions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  session_number int not null default 1,
  title text not null,
  mode public.meeting_mode not null default 'in_person',
  scheduled_at timestamptz,
  speaker_name text,
  location_or_link text,
  completed boolean not null default false
);

-- 6. FINANCE, COSTINGS & REGISTRATION PRICING
create table if not exists public.finance_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete set null,
  entry_type public.finance_type not null default 'expense',
  category text not null default 'other',
  title text not null,
  estimated_bdt numeric(12, 2) not null default 0,
  actual_bdt numeric(12, 2) not null default 0,
  receipt_url text,
  status public.finance_status not null default 'pending_verify',
  submitted_by uuid references public.profiles(id) on delete set null,
  verified_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  participant_name text not null,
  email text,
  phone text,
  department text default 'CSE',
  fee_bdt numeric(10, 2) not null default 0,
  payment_status public.payment_status not null default 'unpaid',
  payment_method text default 'bkash',
  trx_id text,
  verified_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 7. CREATIVE-TO-SOCIAL PIPELINE
create table if not exists public.creative_assets (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete set null,
  title text not null,
  asset_type text not null default 'poster',
  brief text not null default '',
  deadline timestamptz,
  status public.creative_status not null default 'requested',
  assigned_to uuid references public.profiles(id) on delete set null,
  preview_url text,
  download_url text,
  source_drive_url text,
  brand_checklist jsonb not null default '{"pu_sb_logo": false, "cs_pusbc_logo": false, "brand_colors": false, "no_ai_sensitive": true}'::jsonb,
  caption text default '',
  hashtags text[] not null default array['#IEEECSPUSBC', '#IEEECS', '#PremierUniversity']::text[],
  platforms_posted jsonb not null default '{"facebook": false, "instagram": false, "linkedin": false, "youtube": false}'::jsonb,
  post_links jsonb not null default '{}'::jsonb,
  review_note text default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. TASKS, ISSUES & MEMBER UPDATES
create table if not exists public.tasks_issues (
  id uuid primary key default gen_random_uuid(),
  kind public.issue_kind not null default 'issue',
  title text not null,
  description text default '',
  event_id uuid references public.events(id) on delete set null,
  meeting_id uuid references public.meetings(id) on delete set null,
  priority public.priority_level not null default 'normal',
  status public.issue_status not null default 'open',
  assigned_role public.chapter_role,
  assigned_to uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. SHARED CHAPTER NOTES & HANDOVER KNOWLEDGE BASE
create table if not exists public.chapter_notes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'sop',
  content_markdown text not null default '',
  attachment_url text,
  committee_year int not null default extract(year from now())::int,
  is_pinned boolean not null default false,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 10. AUDIT LOGS
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  summary text not null,
  created_at timestamptz not null default now()
);

-- 11. AUTOMATIC UPDATED_AT TRIGGER & NEW USER PROFILE TRIGGER
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_meetings_updated on public.meetings;
create trigger trg_meetings_updated before update on public.meetings
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_events_updated on public.events;
create trigger trg_events_updated before update on public.events
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_finance_updated on public.finance_items;
create trigger trg_finance_updated before update on public.finance_items
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_creative_updated on public.creative_assets;
create trigger trg_creative_updated before update on public.creative_assets
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_tasks_updated on public.tasks_issues;
create trigger trg_tasks_updated before update on public.tasks_issues
  for each row execute function public.handle_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  is_first_user boolean;
begin
  select not exists (select 1 from public.profiles) into is_first_user;
  insert into public.profiles (id, full_name, email, role, requested_role, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    case when is_first_user then 'chairperson'::public.chapter_role else 'volunteer'::public.chapter_role end,
    coalesce((new.raw_user_meta_data->>'requested_role')::public.chapter_role, 'volunteer'::public.chapter_role),
    case when is_first_user then 'active'::public.member_status else 'pending'::public.member_status end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 12. LIGHTWEIGHT KEEP-ALIVE RPC (for 3-day GitHub Actions cron)
create or replace function public.ping_keepalive()
returns text language sql security definer as $$
  select 'ok:' || now()::text;
$$;

-- 13. STORAGE BUCKET FOR RECEIPTS & CHAPTER DOCUMENTS
insert into storage.buckets (id, name, public)
values ('chapter-files', 'chapter-files', true)
on conflict (id) do nothing;

-- 14. ENABLE SUPABASE REALTIME FOR LIVE COLLABORATION
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles',
    'directives',
    'meetings',
    'meeting_rsvps',
    'events',
    'event_sessions',
    'finance_items',
    'event_registrations',
    'creative_assets',
    'tasks_issues',
    'chapter_notes'
  ] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

