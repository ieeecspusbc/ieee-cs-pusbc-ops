-- ============================================================================
-- Register your 2 official login emails here (Edit emails to match Supabase Auth!)
-- Create these 2 users in Supabase -> Authentication -> Users (Disable Signups!)
-- ============================================================================

insert into public.app_accounts (email, account_type, display_name)
values
  ('ieeecspusbc@gmail.com', 'admin', 'Sayeed Ibne Saif (Chair)'),
  ('treasurer.ieeecspusbc@gmail.com', 'treasurer', 'Mahfuz Hossen Sami (Treasurer)')
on conflict (email) do update
  set account_type = excluded.account_type,
      display_name = excluded.display_name;
