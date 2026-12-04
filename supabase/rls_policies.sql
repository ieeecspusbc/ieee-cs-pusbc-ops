-- ============================================================================
-- IEEE CS PUSBC Minimal Workspace — 2-Login RLS Policies
-- Chair/Admin: full access to everything
-- Treasurer: full access to transactions + read-only access to other tables
-- ============================================================================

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
alter table public.meetings enable row level security;
alter table public.mail_entries enable row level security;
alter table public.pad_reports enable row level security;
alter table public.events enable row level security;
alter table public.transactions enable row level security;

-- APP ACCOUNTS
drop policy if exists "accounts_read" on public.app_accounts;
create policy "accounts_read" on public.app_accounts
  for select using (public.is_logged_in_member());

drop policy if exists "accounts_admin_all" on public.app_accounts;
create policy "accounts_admin_all" on public.app_accounts
  for all using (public.is_admin_login());

-- DAILY UPDATES (Admin edits; Treasurer reads)
drop policy if exists "updates_read" on public.daily_updates;
create policy "updates_read" on public.daily_updates
  for select using (public.is_logged_in_member());

drop policy if exists "updates_admin_write" on public.daily_updates;
create policy "updates_admin_write" on public.daily_updates
  for all using (public.is_admin_login());

-- MEETINGS (Admin edits; Treasurer reads)
drop policy if exists "meetings_read" on public.meetings;
create policy "meetings_read" on public.meetings
  for select using (public.is_logged_in_member());

drop policy if exists "meetings_admin_write" on public.meetings;
create policy "meetings_admin_write" on public.meetings
  for all using (public.is_admin_login());

-- MAIL STUDIO (Admin edits; Treasurer reads)
drop policy if exists "mail_read" on public.mail_entries;
create policy "mail_read" on public.mail_entries
  for select using (public.is_logged_in_member());

drop policy if exists "mail_admin_write" on public.mail_entries;
create policy "mail_admin_write" on public.mail_entries
  for all using (public.is_admin_login());

-- OFFICIAL PAD REPORTS (Admin edits; Treasurer can create financial_report + read all)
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

-- EVENTS (Admin edits; Treasurer reads)
drop policy if exists "events_read" on public.events;
create policy "events_read" on public.events
  for select using (public.is_logged_in_member());

drop policy if exists "events_admin_write" on public.events;
create policy "events_admin_write" on public.events
  for all using (public.is_admin_login());

-- TRANSACTIONS (Both Admin & Treasurer have full create/update/delete access)
drop policy if exists "tx_all_members" on public.transactions;
create policy "tx_all_members" on public.transactions
  for all using (public.is_logged_in_member());

-- STORAGE BUCKET POLICIES (Receipts)
drop policy if exists "chapter_files_public_read" on storage.objects;
create policy "chapter_files_public_read" on storage.objects
  for select using (bucket_id = 'chapter-files');

drop policy if exists "chapter_files_member_upload" on storage.objects;
create policy "chapter_files_member_upload" on storage.objects
  for insert with check (bucket_id = 'chapter-files' and public.is_logged_in_member());

drop policy if exists "chapter_files_member_update" on storage.objects;
create policy "chapter_files_member_update" on storage.objects
  for update using (bucket_id = 'chapter-files' and public.is_logged_in_member());
