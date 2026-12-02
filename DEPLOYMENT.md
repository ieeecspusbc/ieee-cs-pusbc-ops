# IEEE CS PUSBC Ops Hub — Complete \$0/Month Production Deployment & CI/CD Guide

Use these **exact standardized names** across all 4 free platforms so every config, secret, and GitHub Action works seamlessly out of the box.

---

## 0. Recommended Naming Convention (Copy & Reuse Everywhere)

| Platform | Exact Name to Use | URL / Identifier |
| :--- | :--- | :--- |
| **GitHub Repo** | `ieee-cs-pusbc-ops` | `https://github.com/<your-org-or-user>/ieee-cs-pusbc-ops` |
| **Supabase Org & Project** | Org: `IEEE CS PUSBC` · Project: `ieee-cs-pusbc-ops` | Region: **Singapore (`ap-southeast-1`)** |
| **Supabase Storage Bucket** | `chapter-files` *(auto-created by `schema.sql`)* | Public read, active-member write |
| **Cloudinary Cloud & Preset** | Preset: `cs_pusbc_unsigned` · Folder: `cs-pusbc` | Unsigned upload preset (no card needed) |
| **Cloudflare Pages Project** | `ieee-cs-pusbc-ops` | Default: `https://ieee-cs-pusbc-ops.pages.dev` |
| **Custom Domain** *(Optional)* | `cs-ops.ieeepusb.org` or `ops.ieeepusb.org` | Free Cloudflare SSL CNAME |

---

## Step 1: Set Up Supabase (Free Tier — Database, Auth & Realtime)

1. Sign up/in at **[supabase.com](https://supabase.com)** (use your chapter email `ieeecspusbc@gmail.com` or Chairperson GitHub).
2. Click **New Project**:
   - **Name:** `ieee-cs-pusbc-ops`
   - **Database Password:** Generate a strong password and store it in your ExCom handover vault.
   - **Region:** `Southeast Asia (Singapore)` — lowest latency for Chattogram/Bangladesh.
   - **Plan:** `Free ($0/month)`.
3. Once created, open **SQL Editor → New query** and run these files in order:
   1. Paste and run **`supabase/schema.sql`** (creates all 12 tables, triggers, `chapter-files` bucket, Realtime publication, and `ping_keepalive()` RPC).
   2. Paste and run **`supabase/rls_policies.sql`** (locks down role-based security & storage permissions).
   3. *(Optional)* Paste and run **`supabase/seed_demo.sql`** (adds Brand Kit & IEEE vTools SOP notes).
4. Configure **Authentication**:
   - Go to **Authentication → URL Configuration**:
     - **Site URL:** `https://ieee-cs-pusbc-ops.pages.dev` *(or your custom domain `https://cs-ops.ieeepusb.org`)*
     - **Redirect URLs:** Add `https://ieee-cs-pusbc-ops.pages.dev/**` and `http://localhost:5173/**`
   - *(Recommended)* Go to **Authentication → Providers → Google** and toggle enabled (paste Google Cloud OAuth Client ID & Secret) for 1-click Gmail login.
5. Copy your API credentials from **Project Settings → API**:
   - **Project URL** → save as `VITE_SUPABASE_URL`
   - **`anon` `public` key** → save as `VITE_SUPABASE_ANON_KEY`

---

## Step 2: Set Up Cloudinary (Free Tier — Full-Res Posters, No Card)

1. Sign up free at **[cloudinary.com](https://cloudinary.com)** (25 free credits/month, no credit card).
2. Copy your **Cloud Name** from the dashboard → save as `VITE_CLOUDINARY_CLOUD_NAME`.
3. Go to **Settings (gear icon) → Upload → Upload presets → Add upload preset**:
   - **Upload preset name:** `cs_pusbc_unsigned`
   - **Signing Mode:** `Unsigned`
   - **Folder:** `cs-pusbc`
   - Click **Save** → save `cs_pusbc_unsigned` as `VITE_CLOUDINARY_UPLOAD_PRESET`.

---

## Step 3: Set Up Cloudflare Pages (Free Tier — Unlimited Bandwidth)

1. Log in at **[dash.cloudflare.com](https://dash.cloudflare.com)**.
2. Copy your **Account ID** (visible on the right sidebar of the Workers & Pages overview page) → save as `CLOUDFLARE_ACCOUNT_ID`.
3. Create the empty Pages project once via **Workers & Pages → Create → Pages → Direct Upload**:
   - **Project name:** `ieee-cs-pusbc-ops` *(must match `.github/workflows/deploy.yml`)*
   - *(Tip: You can upload your local `dist/` folder once here, or let GitHub Actions create the first deployment automatically on your first push!)*
4. Create an API Token for GitHub Actions CI/CD:
   - Go to **My Profile (top right) → API Tokens → Create Token → Custom Token**:
     - **Token name:** `github-ci-ieee-cs-pusbc-ops`
     - **Permissions:** `Account` → `Cloudflare Pages` → `Edit`
   - Click **Create Token** and copy it → save as `CLOUDFLARE_API_TOKEN`.
5. *(Optional Custom Domain)* Inside your `ieee-cs-pusbc-ops` Pages project → **Custom domains → Set up a custom domain** → enter `cs-ops.ieeepusb.org` and add the CNAME record shown in your `ieeepusb.org` DNS panel.

---

## Step 4: Create GitHub Repo & Add CI/CD Secrets

1. Create a new GitHub repository named **`ieee-cs-pusbc-ops`** (Private or Public — both get free GitHub Actions!).
2. Go to **Repo → Settings → Secrets and variables → Actions → New repository secret** and add these **6 secrets**:

| Secret Name | Value |
| :--- | :--- |
| `VITE_SUPABASE_URL` | Your Supabase Project URL (`https://xxxx.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase `anon public` key |
| `VITE_CLOUDINARY_CLOUD_NAME` | Your Cloudinary Cloud Name |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | `cs_pusbc_unsigned` |
| `CLOUDFLARE_API_TOKEN` | Your Cloudflare Pages Edit API token |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare Account ID |

3. Push this local folder to GitHub:

```bash
git branch -M main
git remote add origin https://github.com/<your-username>/ieee-cs-pusbc-ops.git
git push -u origin main
```

---

## Step 5: Automatic CI/CD & Maintenance (Hands-Free Forever!)

Once pushed:
* **Every future `git push` to `main`** automatically runs `.github/workflows/deploy.yml`:
  1. Installs dependencies (`npm ci`)
  2. Runs TypeScript verification (`npm run typecheck`)
  3. Builds the optimized PWA (`npm run build`) with your production secrets
  4. Auto-deploys `dist/` live to **`https://ieee-cs-pusbc-ops.pages.dev`** in ~45 seconds!
* **Every 3 days**, `.github/workflows/keepalive.yml` pings `ping_keepalive()` on Supabase so your free PostgreSQL database **never pauses**.
* **First Sign-Up = Chairperson:** Open your live URL right after deployment and register **your Chairperson account first**. The database trigger automatically activates you as `Chairperson` (`status = active`). Every member who registers after you will appear in your **Committee** tab for 1-click approval!
