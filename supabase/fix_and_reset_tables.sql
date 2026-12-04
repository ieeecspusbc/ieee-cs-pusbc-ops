-- ============================================================================
-- IEEE CS PUSBC Chapter Studio — ONE-CLICK CLEAN SCHEMA & RLS REPAIR SCRIPT
-- Safe: Does NOT touch auth.users (your 2 logins & passwords stay intact!)
-- Fixes any leftover v1 tables/columns so ALL saves persist permanently.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Drop leftover v1 tables & incompatible tables cleanly
drop table if exists public.activity_logs cascade;
drop table if exists public.chapter_notes cascade;
drop table if exists public.tasks_issues cascade;
drop table if exists public.creative_assets cascade;
drop table if exists public.event_registrations cascade;
drop table if exists public.finance_items cascade;
drop table if exists public.event_sessions cascade;
drop table if exists public.meeting_rsvps cascade;
drop table if exists public.directives cascade;
drop table if exists public.profiles cascade;

-- Recreate events & meetings cleanly so v2 columns are guaranteed
drop table if exists public.events cascade;
drop table if exists public.meetings cascade;

-- 2. Keep / create app_accounts (preserves your 2 email mappings)
create table if not exists public.app_accounts (
  email text primary key,
  account_type text not null check (account_type in ('admin', 'treasurer')),
  display_name text not null,
  created_at timestamptz not null default now()
);

-- 3. Create / verify all 6 operational tables
create table if not exists public.daily_updates (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'update' check (kind in ('update', 'todo')),
  tag text not null default 'general',
  title text not null,
  body text default '',
  is_pinned boolean not null default false,
  is_done boolean not null default false,
  due_date date,
  author_name text not null default 'Chair / Admin',
  created_at timestamptz not null default now()
);

create table public.events (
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
  poster_url text default '',
  description text default '',
  highlights text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  meeting_date timestamptz not null default now(),
  mode text not null default 'google_meet' check (mode in ('google_meet', 'in_person', 'hybrid')),
  meet_link text default '',
  location text default 'Academic Building #4, Premier University',
  attendees text[] not null default array[]::text[],
  agenda text[] not null default array[]::text[],
  minutes_body text not null default '',
  decisions text[] not null default array[]::text[],
  ref_no text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mail_entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'template' check (kind in ('previous_mail', 'template')),
  category text not null default 'permission',
  title text not null,
  recipient_hint text default '',
  subject text not null default '',
  body text not null default '',
  variables text[] not null default array[]::text[],
  analysis_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pad_reports (
  id uuid primary key default gen_random_uuid(),
  doc_type text not null default 'event_report' check (
    doc_type in ('event_report', 'official_letter', 'notice', 'financial_report', 'meeting_minutes')
  ),
  ref_no text not null default '',
  doc_date date not null default current_date,
  title text not null,
  recipient_block text default '',
  subject_line text default '',
  body text not null default '',
  meta jsonb not null default '{}'::jsonb,
  signatory_name text not null default 'Sayeed Ibne Saif',
  signatory_title text not null default 'Chairperson, IEEE CS PUSBC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  tx_type text not null check (tx_type in ('income', 'expense')),
  tx_date date not null default current_date,
  title text not null,
  event_tag text not null default 'General Chapter',
  category text not null default 'other',
  unit_rate numeric(12, 2),
  quantity int,
  total_cost_bdt numeric(12, 2),
  amount_bdt numeric(12, 2) not null default 0,
  holder text default '',
  payment_method text not null default 'bkash' check (payment_method in ('bkash', 'nagad', 'cash', 'bank')),
  trx_id text default '',
  notes text default '',
  receipt_url text default '',
  updated_by text not null default 'Treasurer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Triggers & Keep-Alive RPC
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_events_upd on public.events;
create trigger trg_events_upd before update on public.events
  for each row execute function public.set_updated_at();

drop trigger if exists trg_meetings_upd on public.meetings;
create trigger trg_meetings_upd before update on public.meetings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_mail_upd on public.mail_entries;
create trigger trg_mail_upd before update on public.mail_entries
  for each row execute function public.set_updated_at();

drop trigger if exists trg_reports_upd on public.pad_reports;
create trigger trg_reports_upd before update on public.pad_reports
  for each row execute function public.set_updated_at();

drop trigger if exists trg_tx_upd on public.transactions;
create trigger trg_tx_upd before update on public.transactions
  for each row execute function public.set_updated_at();

create or replace function public.ping_keepalive()
returns text language sql security definer as $$
  select 'ok:' || now()::text;
$$;

-- 5. 2-Login RLS Helper Functions & Policies
create or replace function public.current_account_type()
returns text language sql stable security definer set search_path = public as $$
  select coalesce(
    (select account_type from public.app_accounts where lower(email) = lower(auth.jwt()->>'email') limit 1),
    case
      when lower(coalesce(auth.jwt()->>'email', '')) like '%treasurer%' then 'treasurer'
      else 'admin'
    end
  );
$$;

create or replace function public.is_admin_login()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and public.current_account_type() = 'admin';
$$;

create or replace function public.is_logged_in_member()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and public.current_account_type() in ('admin', 'treasurer');
$$;

alter table public.app_accounts enable row level security;
alter table public.daily_updates enable row level security;
alter table public.events enable row level security;
alter table public.meetings enable row level security;
alter table public.mail_entries enable row level security;
alter table public.pad_reports enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "accounts_read" on public.app_accounts;
create policy "accounts_read" on public.app_accounts
  for select using (public.is_logged_in_member());
drop policy if exists "accounts_admin_all" on public.app_accounts;
create policy "accounts_admin_all" on public.app_accounts
  for all using (public.is_admin_login());

drop policy if exists "updates_read" on public.daily_updates;
create policy "updates_read" on public.daily_updates
  for select using (public.is_logged_in_member());
drop policy if exists "updates_admin_write" on public.daily_updates;
create policy "updates_admin_write" on public.daily_updates
  for all using (public.is_admin_login());

drop policy if exists "events_read" on public.events;
create policy "events_read" on public.events
  for select using (public.is_logged_in_member());
drop policy if exists "events_admin_write" on public.events;
create policy "events_admin_write" on public.events
  for all using (public.is_admin_login());

drop policy if exists "meetings_read" on public.meetings;
create policy "meetings_read" on public.meetings
  for select using (public.is_logged_in_member());
drop policy if exists "meetings_admin_write" on public.meetings;
create policy "meetings_admin_write" on public.meetings
  for all using (public.is_admin_login());

drop policy if exists "mail_read" on public.mail_entries;
create policy "mail_read" on public.mail_entries
  for select using (public.is_logged_in_member());
drop policy if exists "mail_admin_write" on public.mail_entries;
create policy "mail_admin_write" on public.mail_entries
  for all using (public.is_admin_login());

drop policy if exists "reports_read" on public.pad_reports;
create policy "reports_read" on public.pad_reports
  for select using (public.is_logged_in_member());
drop policy if exists "reports_admin_write" on public.pad_reports;
create policy "reports_admin_write" on public.pad_reports
  for all using (public.is_admin_login());
drop policy if exists "reports_treasurer_finance" on public.pad_reports;
create policy "reports_treasurer_finance" on public.pad_reports
  for insert with check (public.is_logged_in_member() and doc_type = 'financial_report');
drop policy if exists "reports_treasurer_finance_update" on public.pad_reports;
create policy "reports_treasurer_finance_update" on public.pad_reports
  for update using (public.is_logged_in_member() and doc_type = 'financial_report');

drop policy if exists "tx_all_members" on public.transactions;
create policy "tx_all_members" on public.transactions
  for all using (public.is_logged_in_member());

-- 6. Storage & Realtime
insert into storage.buckets (id, name, public)
values ('chapter-files', 'chapter-files', true)
on conflict (id) do nothing;

drop policy if exists "chapter_files_public_read" on storage.objects;
create policy "chapter_files_public_read" on storage.objects
  for select using (bucket_id = 'chapter-files');
drop policy if exists "chapter_files_member_upload" on storage.objects;
create policy "chapter_files_member_upload" on storage.objects
  for insert with check (bucket_id = 'chapter-files' and public.is_logged_in_member());
drop policy if exists "chapter_files_member_update" on storage.objects;
create policy "chapter_files_member_update" on storage.objects
  for update using (bucket_id = 'chapter-files' and public.is_logged_in_member());

-- 6B. Realtime Publication
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'daily_updates',
    'events',
    'meetings',
    'mail_entries',
    'pad_reports',
    'transactions'
  ] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- 7. Explicit PostgreSQL Role Grants (Fixes "permission denied for table ...")
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on
  public.app_accounts,
  public.daily_updates,
  public.events,
  public.meetings,
  public.mail_entries,
  public.pad_reports,
  public.transactions
to authenticated;

grant usage, select on all sequences in schema public to authenticated;

grant execute on function public.current_account_type() to authenticated;
grant execute on function public.is_admin_login() to authenticated;
grant execute on function public.is_logged_in_member() to authenticated;
grant execute on function public.ping_keepalive() to anon, authenticated;

-- Reload PostgREST schema cache so Supabase API sees the new tables immediately
notify pgrst, 'reload schema';

