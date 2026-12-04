-- ============================================================================
-- Safe Idempotent Migration: Add Events Table + Treasurer Report Save Policy
-- Run this once in Supabase SQL Editor (safe to run on your existing database!)
-- ============================================================================

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'workshop' check (
    category in ('bootcamp', 'workshop', 'seminar', 'competition', 'bpc_grant', 'other')
  ),
  status text not null default 'upcoming' check (status in ('upcoming', 'ongoing', 'completed')),
  start_date date not null default current_date,
  end_date date,
  event_time text default '',
  venue text default 'Academic Building #4, Premier University',
  speakers text default '',
  ieee_attendees text default '',
  non_ieee_attendees text default '',
  microsite_url text default '',
  form_url text default '',
  description text default '',
  highlights text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_events_upd on public.events;
create trigger trg_events_upd before update on public.events
  for each row execute function public.set_updated_at();

alter table public.events enable row level security;

drop policy if exists "events_read" on public.events;
create policy "events_read" on public.events
  for select using (public.is_logged_in_member());

drop policy if exists "events_admin_write" on public.events;
create policy "events_admin_write" on public.events
  for all using (public.is_admin_login());

-- Allow Treasurer to also update/save financial_report entries in pad_reports
drop policy if exists "reports_treasurer_finance_update" on public.pad_reports;
create policy "reports_treasurer_finance_update" on public.pad_reports
  for update using (public.is_logged_in_member() and doc_type = 'financial_report');

-- Ensure Realtime includes public.events
do $$
begin
  alter publication supabase_realtime add table public.events;
exception when duplicate_object then null;
end $$;
