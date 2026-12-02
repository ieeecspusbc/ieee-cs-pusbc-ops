-- ============================================================================
-- IEEE CS PUSBC Operations Hub — Row-Level Security (RLS) Policies
-- Enforces Role-Based Access Control directly inside PostgreSQL
-- ============================================================================

-- Helper functions to check current user's active status & role safely
create or replace function public.is_active_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'active'
  );
$$;

create or replace function public.current_user_role()
returns public.chapter_role language sql stable security definer set search_path = public as $$
  select role from public.profiles
  where id = auth.uid() and status = 'active'
  limit 1;
$$;

create or replace function public.has_any_role(roles public.chapter_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'active' and role = any(roles)
  );
$$;

-- Enable RLS on every table
alter table public.profiles enable row level security;
alter table public.directives enable row level security;
alter table public.meetings enable row level security;
alter table public.meeting_rsvps enable row level security;
alter table public.events enable row level security;
alter table public.event_sessions enable row level security;
alter table public.finance_items enable row level security;
alter table public.event_registrations enable row level security;
alter table public.creative_assets enable row level security;
alter table public.tasks_issues enable row level security;
alter table public.chapter_notes enable row level security;
alter table public.activity_logs enable row level security;

-- PROFILES
drop policy if exists "profiles_read" on public.profiles;
create policy "profiles_read" on public.profiles
  for select using (auth.uid() = id or public.is_active_member());

drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and status = (select p.status from public.profiles p where p.id = auth.uid())
  );

drop policy if exists "profiles_chair_manage" on public.profiles;
create policy "profiles_chair_manage" on public.profiles
  for update using (
    public.has_any_role(array['chairperson']::public.chapter_role[])
    or (
      public.has_any_role(array['general_secretary']::public.chapter_role[])
      and role <> 'chairperson'::public.chapter_role
    )
  );

-- DIRECTIVES
drop policy if exists "directives_read" on public.directives;
create policy "directives_read" on public.directives
  for select using (public.is_active_member());

drop policy if exists "directives_exec_write" on public.directives;
create policy "directives_exec_write" on public.directives
  for insert with check (public.has_any_role(array['chairperson', 'vice_chair', 'general_secretary']::public.chapter_role[]));

drop policy if exists "directives_ack_or_exec_update" on public.directives;
create policy "directives_ack_or_exec_update" on public.directives
  for update using (public.is_active_member());

drop policy if exists "directives_chair_delete" on public.directives;
create policy "directives_chair_delete" on public.directives
  for delete using (public.has_any_role(array['chairperson', 'general_secretary']::public.chapter_role[]));

-- MEETINGS & RSVPS
drop policy if exists "meetings_read" on public.meetings;
create policy "meetings_read" on public.meetings
  for select using (public.is_active_member());

drop policy if exists "meetings_exec_write" on public.meetings;
create policy "meetings_exec_write" on public.meetings
  for all using (public.has_any_role(array['chairperson', 'vice_chair', 'general_secretary']::public.chapter_role[]));

drop policy if exists "rsvps_read" on public.meeting_rsvps;
create policy "rsvps_read" on public.meeting_rsvps
  for select using (public.is_active_member());

drop policy if exists "rsvps_own_write" on public.meeting_rsvps;
create policy "rsvps_own_write" on public.meeting_rsvps
  for insert with check (auth.uid() = user_id and public.is_active_member());

drop policy if exists "rsvps_own_or_gs_update" on public.meeting_rsvps;
create policy "rsvps_own_or_gs_update" on public.meeting_rsvps
  for update using (
    auth.uid() = user_id
    or public.has_any_role(array['chairperson', 'general_secretary']::public.chapter_role[])
  );

-- EVENTS & SESSIONS
drop policy if exists "events_read" on public.events;
create policy "events_read" on public.events
  for select using (public.is_active_member());

drop policy if exists "events_manage" on public.events;
create policy "events_manage" on public.events
  for all using (public.has_any_role(array['chairperson', 'vice_chair', 'general_secretary', 'public_relations']::public.chapter_role[]));

drop policy if exists "sessions_read" on public.event_sessions;
create policy "sessions_read" on public.event_sessions
  for select using (public.is_active_member());

drop policy if exists "sessions_manage" on public.event_sessions;
create policy "sessions_manage" on public.event_sessions
  for all using (public.has_any_role(array['chairperson', 'vice_chair', 'general_secretary']::public.chapter_role[]));

-- FINANCE & REGISTRATIONS (Strict Treasurer / Chair Protection)
drop policy if exists "finance_read" on public.finance_items;
create policy "finance_read" on public.finance_items
  for select using (public.is_active_member());

drop policy if exists "finance_member_submit" on public.finance_items;
create policy "finance_member_submit" on public.finance_items
  for insert with check (
    public.is_active_member()
    and (
      status = 'pending_verify'
      or public.has_any_role(array['chairperson', 'treasurer']::public.chapter_role[])
    )
  );

drop policy if exists "finance_treasurer_chair_update" on public.finance_items;
create policy "finance_treasurer_chair_update" on public.finance_items
  for update using (public.has_any_role(array['chairperson', 'treasurer']::public.chapter_role[]));

drop policy if exists "finance_chair_delete" on public.finance_items;
create policy "finance_chair_delete" on public.finance_items
  for delete using (public.has_any_role(array['chairperson', 'treasurer']::public.chapter_role[]));

drop policy if exists "registrations_read" on public.event_registrations;
create policy "registrations_read" on public.event_registrations
  for select using (public.has_any_role(array['chairperson', 'vice_chair', 'general_secretary', 'treasurer']::public.chapter_role[]));

drop policy if exists "registrations_manage" on public.event_registrations;
create policy "registrations_manage" on public.event_registrations
  for all using (public.has_any_role(array['chairperson', 'treasurer', 'general_secretary']::public.chapter_role[]));

-- CREATIVE ASSETS (Graphics <-> Review <-> Social Media)
drop policy if exists "creative_read" on public.creative_assets;
create policy "creative_read" on public.creative_assets
  for select using (public.is_active_member());

drop policy if exists "creative_create" on public.creative_assets;
create policy "creative_create" on public.creative_assets
  for insert with check (
    public.has_any_role(array['chairperson', 'vice_chair', 'general_secretary', 'graphics_designer', 'public_relations', 'social_media']::public.chapter_role[])
  );

drop policy if exists "creative_update" on public.creative_assets;
create policy "creative_update" on public.creative_assets
  for update using (
    public.has_any_role(array['chairperson', 'vice_chair', 'general_secretary', 'graphics_designer', 'social_media', 'public_relations']::public.chapter_role[])
  );

drop policy if exists "creative_delete" on public.creative_assets;
create policy "creative_delete" on public.creative_assets
  for delete using (public.has_any_role(array['chairperson', 'general_secretary']::public.chapter_role[]));

-- TASKS, ISSUES & NOTES
drop policy if exists "tasks_read" on public.tasks_issues;
create policy "tasks_read" on public.tasks_issues
  for select using (public.is_active_member());

drop policy if exists "tasks_create" on public.tasks_issues;
create policy "tasks_create" on public.tasks_issues
  for insert with check (public.is_active_member());

drop policy if exists "tasks_update" on public.tasks_issues;
create policy "tasks_update" on public.tasks_issues
  for update using (
    auth.uid() = created_by
    or auth.uid() = assigned_to
    or public.has_any_role(array['chairperson', 'vice_chair', 'general_secretary']::public.chapter_role[])
  );

drop policy if exists "notes_read" on public.chapter_notes;
create policy "notes_read" on public.chapter_notes
  for select using (public.is_active_member());

drop policy if exists "notes_write" on public.chapter_notes;
create policy "notes_write" on public.chapter_notes
  for all using (public.is_active_member());

drop policy if exists "logs_read" on public.activity_logs;
create policy "logs_read" on public.activity_logs
  for select using (public.is_active_member());

drop policy if exists "logs_insert" on public.activity_logs;
create policy "logs_insert" on public.activity_logs
  for insert with check (public.is_active_member());

-- STORAGE BUCKET POLICIES (chapter-files: public read, active member upload)
drop policy if exists "chapter_files_public_read" on storage.objects;
create policy "chapter_files_public_read" on storage.objects
  for select using (bucket_id = 'chapter-files');

drop policy if exists "chapter_files_member_upload" on storage.objects;
create policy "chapter_files_member_upload" on storage.objects
  for insert with check (
    bucket_id = 'chapter-files'
    and public.is_active_member()
  );

drop policy if exists "chapter_files_member_update" on storage.objects;
create policy "chapter_files_member_update" on storage.objects
  for update using (
    bucket_id = 'chapter-files'
    and public.is_active_member()
  );

