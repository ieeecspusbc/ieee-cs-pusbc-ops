-- ============================================================================
-- IEEE CS PUSBC — AI/ML Bootcamp 2026 Official Event + Real Finance Import
-- Based on: https://aimlbootcamp2026.vercel.app/ & BOOTCAMP FINANCE - Finance.csv
-- Safe to run on your live Supabase database (adds new columns without losing data!)
-- ============================================================================

-- 1. Safely add new columns to events & transactions
alter table public.events add column if not exists poster_url text default '';

alter table public.transactions add column if not exists unit_rate numeric(12, 2);
alter table public.transactions add column if not exists quantity int;
alter table public.transactions add column if not exists total_cost_bdt numeric(12, 2);
alter table public.transactions add column if not exists holder text default '';

-- 2. Re-seed AI/ML Bootcamp 2026 Event cleanly (prevents duplicates on re-run)
delete from public.events where title = 'AI/ML Bootcamp 2026';

insert into public.events (
  title,
  category,
  status,
  start_date,
  end_date,
  event_time,
  venue,
  speakers,
  ieee_attendees,
  non_ieee_attendees,
  microsite_url,
  form_url,
  poster_url,
  description,
  highlights
) values (
  'AI/ML Bootcamp 2026',
  'bootcamp',
  'ongoing',
  '2026-12-15',
  '2027-01-26',
  '6 Weeks · 8 Sessions (3 Online + 5 Offline)',
  'Academic Building #4 & #5 (541 O.R. Nizam Road, GEC Circle), Premier University',
  'IEEE CS PUSBC Faculty Mentors & Industry Professionals',
  '14',
  '34',
  'https://aimlbootcamp2026.vercel.app/',
  'https://forms.gle/pKzK7a8EMf8Vpo2WA',
  '/posters/aiml-bootcamp-2026.jpg',
  E'A hands-on, beginner-friendly 6-week AI & Machine Learning bootcamp by IEEE CS PUSBC for Premier University CSE & EEE students. Starts with Python fundamentals and finishes with a deployed Streamlit & GitHub ML application.\n\nPhase 1 (Online · 3 Sessions): S1 Intro to Python · S2 NumPy & Pandas · S3 Data Analysis & Visualization.\nPhase 2 (In-Person · 5 Sessions): S4 Intro to AI/ML & Deep Learning · S5 Scikit-learn ML Fundamentals · S6 Practical ML Project · S7 Model Deployment (Streamlit & GitHub) · S8 Final Project Showcase & Certificate Distribution.',
  E'• 48 Confirmed Cohort 2026 Seats (14 IEEE Student Members @ ৳350 + 34 General Members @ ৳450).\n• Registration Expected: ৳20,200 | Collected: ৳17,700 (42 paid, 6 due = ৳2,500) + University Fund: ৳25,000.\n• Perks: Swag Kit (A5 Notebook, KeyRing, Badge Pin, Pen, Mobile Stand), Quiz Prizes, Refreshments, Certificates & Deployed AI/ML Projects.'
);

-- 3. Insert Exact Finance Rows from BOOTCAMP FINANCE - Finance.csv
-- Totals: Received = ৳42,700 | Paid Out = ৳7,550 | In Fund Now = ৳35,150 | Reg Due = ৳2,500 | Vendor Due = ৳11,200
delete from public.transactions where event_tag = 'AI/ML Bootcamp 2026';

insert into public.transactions (
  tx_type, tx_date, title, event_tag, category, unit_rate, quantity, total_cost_bdt, amount_bdt, holder, payment_method, trx_id, notes, updated_by
) values
  -- INCOME / FUNDS RECEIVED (Total Received = ৳42,700; Reg Due = ৳2,500)
  ('income',  '2026-12-02', 'University Fund Transferred', 'AI/ML Bootcamp 2026', 'University Fund', null, null, 25000, 25000, 'Sayeed', 'bank', 'PU-FUND-2026', 'University fund transferred and held by Sayeed.', 'Sayeed Ibne Saif (Chair)'),
  ('income',  '2026-12-01', 'IEEE Student Member Registration (12 of 14 Paid)', 'AI/ML Bootcamp 2026', 'Registration', 350, 14, 4900, 4200, 'Sami', 'bkash', 'IEEE-REG-12/14', '12 paid (৳4,200) held by Sami; 2 IEEE members due (৳700).', 'Mahfuz Hossen Sami (Treasurer)'),
  ('income',  '2026-12-01', 'General Member Registration (30 of 34 Paid)', 'AI/ML Bootcamp 2026', 'Registration', 450, 34, 15300, 13500, 'Sami', 'bkash', 'GEN-REG-30/34', '30 paid (৳13,500) held by Sami; 4 General members due (৳1,800). Total Reg Paid = ৳17,700.', 'Mahfuz Hossen Sami (Treasurer)'),

  -- COSTINGS & EXPENSES (Total Budgeted = ৳18,750 | Paid So Far = ৳7,550 | Remaining Due = ৳11,200)
  ('expense', '2026-12-04', 'Given to Hameem for X-Stand cost', 'AI/ML Bootcamp 2026', 'Printing & Banner', 350, 1, 350, 350, 'Hameem', 'cash', '', 'Paid in full on 04 Dec 2026 for event X-Stand.', 'Mahfuz Hossen Sami (Treasurer)'),
  ('expense', '2026-12-03', 'Mobile Stand', 'AI/ML Bootcamp 2026', 'Swag Kit', 20, 100, 2000, 1000, 'Sayeed / Sami', 'cash', '', '৳1,000 paid on 03 Dec 2026; ৳1,000 remaining due.', 'Mahfuz Hossen Sami (Treasurer)'),
  ('expense', '2026-12-02', 'Pen', 'AI/ML Bootcamp 2026', 'Swag Kit', 17, 100, 1700, 1700, 'Sayeed / Sami', 'cash', '', '100 pens paid in full (৳1,700).', 'Mahfuz Hossen Sami (Treasurer)'),
  ('expense', '2026-12-02', 'Swag & Printing Advance Payment (02 Dec Batch)', 'AI/ML Bootcamp 2026', 'Vendor Advance', null, null, 0, 4500, 'Sayeed / Sami', 'cash', '', '৳4,500 advance paid on 02 Dec against the ৳18,400 swag & crest order (leaves ৳11,200 remaining vendor due).', 'Mahfuz Hossen Sami (Treasurer)'),
  ('expense', '2026-12-04', 'A5 Notebook', 'AI/ML Bootcamp 2026', 'Swag Kit', 50, 100, 5000, 0, '', 'cash', '', 'Quoted 100 pcs @ ৳50. Update Paid amount when cleared.', 'Mahfuz Hossen Sami (Treasurer)'),
  ('expense', '2026-12-04', 'KeyRing', 'AI/ML Bootcamp 2026', 'Swag Kit', 25, 100, 2500, 0, '', 'cash', '', 'Quoted 100 pcs @ ৳25.', 'Mahfuz Hossen Sami (Treasurer)'),
  ('expense', '2026-12-04', 'Badge Pin', 'AI/ML Bootcamp 2026', 'Swag Kit', 18, 100, 1800, 0, '', 'cash', '', 'Quoted 100 pcs @ ৳18.', 'Mahfuz Hossen Sami (Treasurer)'),
  ('expense', '2026-12-04', 'Teacher Mug', 'AI/ML Bootcamp 2026', 'Gifts & Crests', 250, 10, 2500, 0, '', 'cash', '', 'Quoted 10 mugs @ ৳250.', 'Mahfuz Hossen Sami (Treasurer)'),
  ('expense', '2026-12-04', 'Instructor Crest', 'AI/ML Bootcamp 2026', 'Gifts & Crests', 700, 2, 1400, 0, '', 'cash', '', 'Quoted 2 crests @ ৳700.', 'Mahfuz Hossen Sami (Treasurer)'),
  ('expense', '2026-12-04', 'Champion Crest', 'AI/ML Bootcamp 2026', 'Gifts & Crests', null, 3, 1000, 0, '', 'cash', '', 'Quoted 3 Champion Crests (৳1,000 total).', 'Mahfuz Hossen Sami (Treasurer)'),
  ('expense', '2026-12-04', 'Pen Logo Print', 'AI/ML Bootcamp 2026', 'Swag Kit', 5, 100, 500, 0, '', 'cash', '', 'Quoted 100 prints @ ৳5.', 'Mahfuz Hossen Sami (Treasurer)');

-- Refresh PostgREST schema cache
notify pgrst, 'reload schema';
