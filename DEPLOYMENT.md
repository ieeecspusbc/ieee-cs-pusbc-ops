# IEEE CS PUSBC Chapter Studio — \$0/Month Production Deployment (Vercel + Supabase)

Strictly **2 private logins** (`Chair / Admin` and `Treasurer`), **no public registration**, **Official IEEE CS PUSBC A4 Pad PDF export**, and **automatic CI/CD** on **Vercel Hobby (Free, No Card)** + **Supabase Free** + **Cloudinary Free**.

---

## Step 1: Supabase Setup (Already Done / Verify 2 Logins)
1. In your Supabase project **`ieee-cs-pusbc-ops`** → **SQL Editor**, make sure you ran:
   - `supabase/schema.sql`
   - `supabase/rls_policies.sql`
2. Disable public signups: **Authentication → Providers → Email** (or **Authentication → Settings**) → turn **OFF** public signups.
3. Add your **2 logins** manually under **Authentication → Users → Add user → Create new user** (check **Auto Confirm User**):
   - **Admin / Chair:** e.g. `ieeecspusbc@gmail.com`
   - **Treasurer:** e.g. `treasurer.ieeecspusbc@gmail.com`
4. Run `supabase/seed_demo.sql` with those exact 2 emails so the database maps them to `'admin'` and `'treasurer'`.
5. Under **Authentication → URL Configuration**:
   - **Site URL:** `https://ieee-cs-pusbc-ops.vercel.app`
   - **Redirect URLs:** `https://ieee-cs-pusbc-ops.vercel.app/**`

---

## Step 2: Deploy Free on Vercel (2 Minutes, Auto-Deploys on Every Push!)
1. Go to **[vercel.com/new](https://vercel.com/new)** and sign in with GitHub.
2. Click **Import** next to **`ieeecspusbc/ieee-cs-pusbc-ops`**.
3. Keep the auto-detected settings (`Framework: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
4. Expand **Environment Variables** and add these **4 variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_CLOUDINARY_CLOUD_NAME`
   - `VITE_CLOUDINARY_UPLOAD_PRESET` (`cs_pusbc_unsigned`)
5. Click **Deploy**!

Your live studio will be online in ~30 seconds at **`https://ieee-cs-pusbc-ops.vercel.app`** — and every future `git push` to `main` automatically rebuilds and redeploys live!

---

## Step 3: Automatic Keep-Alive (Prevents Supabase 7-Day Pause)
Your GitHub repo already includes `.github/workflows/keepalive.yml` (pings Supabase every 3 days using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in GitHub Actions Secrets).
