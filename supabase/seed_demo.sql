-- ============================================================================
-- Optional Starter Seed for Chapter Notes (Run after creating your first admin)
-- ============================================================================

insert into public.chapter_notes (title, category, content_markdown, committee_year, is_pinned)
values
(
  'IEEE CS PUSBC Brand & Social Media Checklist',
  'brand_kit',
  E'## Official Brand Colors\n- Primary Orange: `#f39c12`\n- Secondary Amber: `#e67e22`\n- Deep Slate: `#2c3e50`\n\n## Co-Branding Rules\n1. Top-Left: Premier University + IEEE PU SB logo\n2. Top-Right: IEEE CS PUSBC chapter badge\n3. Standard Hashtags: `#IEEECSPUSBC #IEEECS #PremierUniversity`\n4. Never use AI-generated imagery on condolence or memorial posts.',
  2026,
  true
),
(
  'IEEE vTools Event Reporting Checklist',
  'sop',
  E'## After Every Event / Session\n1. Collect final attendance count (IEEE members vs. Non-IEEE students)\n2. Save 3–5 high-resolution event photos\n3. Log final Treasurer budget summary\n4. General Secretary submits event report on IEEE vTools within 7 days.',
  2026,
  true
)
on conflict do nothing;
