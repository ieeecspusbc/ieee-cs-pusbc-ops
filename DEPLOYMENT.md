# IEEE CS PUSBC Chapter Studio — 2-Login Production Setup (\$0/Month)

Strictly **2 private logins** (`Chair / Admin` and `Treasurer`), **no public registration**, **Official IEEE CS PUSBC A4 Pad PDF export**, and **automatic CI/CD deploy** via Cloudflare Workers Static Assets + Supabase + Cloudinary.

---

## Step 1: Supabase Setup (2-Login Private Database)
1. Open your Supabase project **`ieee-cs-pusbc-ops`** → **SQL Editor**.
2. Run **`supabase/schema.sql`** (creates `app_accounts`, `daily_updates`, `meetings`, `mail_entries`, `pad_reports`, `transactions`, storage bucket, and Realtime).
3. Run **`supabase/rls_policies.sql`** (grants Chair/Admin full access, and Treasurer full access to `transactions` + Financial Pad PDFs + read-only on other views).
4. **Create your 2 logins manually (and disable public signup):**
   - Go to **Authentication → Providers → Email** → turn **OFF** *"Enable sign ups"* (or *"Allow new users to sign up"* under Authentication → Settings) so nobody else can register.
   - Go to **Authentication → Users → Add user → Create new user**:
     1. **Admin / Chair:** e.g. `ieeecspusbc@gmail.com` + strong password (check **Auto Confirm User**).
     2. **Treasurer:** e.g. `treasurer.ieeecspusbc@gmail.com` + strong password (check **Auto Confirm User**).
   - Edit & run **`supabase/seed_demo.sql`** with those exact 2 emails so the database maps them cleanly to `'admin'` and `'treasurer'`.

---

## Step 2: Cloudflare Workers Auto-Deploy Variables
In **Cloudflare Dashboard → Workers & Pages → `ieee-cs-pusbc-ops` → Settings → Build → Variables and secrets**, add these **4 build variables**:
* `VITE_SUPABASE_URL`
* `VITE_SUPABASE_ANON_KEY`
* `VITE_CLOUDINARY_CLOUD_NAME`
* `VITE_CLOUDINARY_UPLOAD_PRESET` (`cs_pusbc_unsigned`)

Every push to `main` automatically runs `npm run build` and deploys `dist/` via `wrangler.jsonc` (`npx wrangler deploy`) with native SPA routing.

---

## Step 3: GitHub Actions (CI Check + 3-Day Supabase Keep-Alive)
Under **GitHub Repo → Settings → Secrets and variables → Actions**, keep `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` saved so `.github/workflows/keepalive.yml` pings Supabase every 3 days forever.
