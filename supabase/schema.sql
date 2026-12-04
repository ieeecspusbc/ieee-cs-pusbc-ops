-- ============================================================================
-- IEEE CS PUSBC Minimal Workspace — 2-Login PostgreSQL Schema (Supabase Free)
-- Strictly 2 logins only: 'admin' (Chair) and 'treasurer' (no registration)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. ACCOUNTS MAP (Maps your 2 Supabase Auth users to admin / treasurer)
create table if not exists public.app_accounts (
  email text primary key,
  account_type text not null check (account_type in ('admin', 'treasurer')),
  display_name text not null,
  created_at timestamptz not null default now()
);

-- 2. DAILY UPDATES & QUICK CHECKLIST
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

-- 3. MEETING MINUTES & NOTES
create table if not exists public.meetings (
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

-- 4. PREVIOUS MAILS & REUSABLE EMAIL TEMPLATES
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

-- 5. REPORTS & OFFICIAL PAD DOCUMENTS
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

-- 5B. CHAPTER EVENTS & INITIATIVES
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

-- 6. TREASURER TRANSACTIONS & COSTING NOTES
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  tx_type text not null check (tx_type in ('income', 'expense')),
  tx_date date not null default current_date,
  title text not null,
  event_tag text not null default 'General Chapter',
  category text not null default 'other',
  amount_bdt numeric(12, 2) not null default 0,
  payment_method text not null default 'bkash' check (payment_method in ('bkash', 'nagad', 'cash', 'bank')),
  trx_id text default '',
  notes text default '',
  receipt_url text default '',
  updated_by text not null default 'Treasurer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- UPDATED_AT TRIGGER
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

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

-- KEEP-ALIVE RPC (for 3-day GitHub Actions ping)
create or replace function public.ping_keepalive()
returns text language sql security definer as $$
  select 'ok:' || now()::text;
$$;

-- STORAGE BUCKET FOR RECEIPTS
insert into storage.buckets (id, name, public)
values ('chapter-files', 'chapter-files', true)
on conflict (id) do nothing;

-- REALTIME PUBLICATION
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'daily_updates',
    'meetings',
    'events',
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

-- EXPLICIT POSTGRESQL GRANTS FOR SUPABASE AUTHENTICATED ROLE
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
grant execute on function public.ping_keepalive() to anon, authenticated;
notify pgrst, 'reload schema';

