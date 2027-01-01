# Praisetech Coffee — 3D Animated Coffee Website

A five-page coffee shop website (Home / Products / Facility / Reviews /
Visit & Order) with an interactive 3D hero (rotating takeaway cups, floating
beans, steam), searchable menu, cart with pickup checkout, table
reservations, customer reviews held for owner approval, contact enquiries,
and an owner backend at `/admin`.

It is a **demo** with sample menu, prices and reviews, ready to rebrand for a
real café. No online payment is taken; customers pay at pickup.

**Stack:** Vite + React + TypeScript + Three.js frontend, Supabase
(Postgres + Auth + Row Level Security) backend. It also runs fully in
**demo mode** with sample data and no backend at all, so you can put it
online free today and connect the real backend later.

---

## 1. Put it online free right now (showcase demo mode)

No domain name or paid hosting needed. Pick **one** of these; Cloudflare
Pages is recommended.

First, push this folder to a GitHub repository (suggested name:
`praisetech-coffee`).

### Option A — Cloudflare Pages (recommended)

1. Create a free account at <https://dash.cloudflare.com> (no card needed).
2. Go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Choose the `praisetech-coffee` repository.
4. Build settings:
   - **Framework preset:** Vite (or None)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Deploy. Your free address looks like
   `https://praisetech-coffee.pages.dev` (if that name is taken, Cloudflare
   adds a suffix). The included `public/_redirects` file makes page refreshes
   and direct links work.
6. Every push to GitHub redeploys automatically.

Free-plan notes: unlimited static requests/bandwidth, 500 builds/month,
20,000 files per site, 25 MiB max per file. More than enough for this site.

### Option B — Netlify

1. Create a free account at <https://app.netlify.com>.
2. **Add new site → Import an existing project → GitHub**, pick the repo.
3. Build settings are read from the included `netlify.toml`
   (build command `npm run build`, publish directory `dist`).
4. Deploy. Your free address looks like
   `https://praisetech-coffee.netlify.app` — you can rename the site in
   **Site configuration → Change site name** if the name is available.

Free-plan note: new Netlify free accounts get 300 credits/month shared
between deploys and bandwidth; if they run out, sites pause until the next
cycle. Fine for a demo, tighter than Cloudflare for real traffic.

### Option C — GitHub Pages

1. In the repo go to **Settings → Pages → Build and deployment →
   Source: GitHub Actions**.
2. Push to `main` (or run the workflow manually from the **Actions** tab).
   The included workflow builds with the correct sub-path base and an SPA
   fallback, and publishes to
   `https://praisehim30.github.io/praisetech-coffee/`.

### What demo mode means

With no Supabase variables set, the site runs as a showcase: sample menu and
reviews, and cart/orders/reservations/reviews/admin are saved only in each
visitor's own browser (`localStorage`). The owner backend at `/admin` lets
you create a demo username/password in that browser to try approving reviews
and editing the menu. **This is not real security and real customers'
orders will not reach you** — connect Supabase (next section) before using
it for a real café.

---

## 2. Connect the real backend (Supabase, free tier)

Do this when a real café needs to actually receive orders, reservations and
reviews in the owner backend.

1. Create a free project at <https://supabase.com> (no card needed).
2. In the project, open **SQL Editor → New query**, paste all of
   [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. This
   creates the tables and Row Level Security policies: the public can read
   the menu/approved reviews and submit orders, reservations, enquiries and
   pending reviews, but cannot read anyone's private details or change
   anything; only the signed-in owner can manage everything.
3. Optional: run [`supabase/seed-demo.sql`](supabase/seed-demo.sql) to start
   with the sample menu and reviews, then edit/delete them in `/admin`.
4. Create your owner login: **Authentication → Users → Add user**, enter
   your email and a strong password (you set it there — never send it in
   chat or commit it to GitHub).
5. **Disable public sign-ups** (important): **Authentication → Providers →
   Email**, turn **off** "Allow new users to sign up". Any authenticated
   user is treated as the owner, so nobody else must be able to register.
6. Get your keys: **Project Settings → API** — copy the **Project URL** and
   the **anon public** key. Never use or share the `service_role` key in
   this frontend.
7. Add environment variables in your host and redeploy:
   - Cloudflare Pages: **Settings → Environment variables**
   - Netlify: **Site configuration → Environment variables**
   - GitHub Pages: repo **Settings → Secrets and variables → Actions →
     Variables** (the workflow already reads them)

   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

8. Open your site, go to `/admin`, sign in with the owner email/password,
   and check Orders / Reservations / Enquiries / Reviews / Menu / Business
   details. Place a test order from the menu and confirm it appears.

Free-tier limits that matter: Supabase free gives 2 active projects, a
500 MB database and 50,000 monthly active auth users, but **free projects
pause after about a week of low activity** — resume from the Supabase
dashboard if orders stop arriving, and upgrade before relying on it for a
busy paying client. There are no automatic backups on the free plan.

> Honest status: this codebase was build-verified and smoke-tested in demo
> mode, but it has **not been tested against a live Supabase project**.
> Follow the steps above and test sign-in, a test order, a reservation and
> review approval once before showing a client the live backend.

---

## 3. Rebrand for a real café client

1. Sign in at `/admin` → **Business details**: set the café name, tagline,
   phone/WhatsApp, email, address and hours.
2. **Menu & prices**: replace the sample items with the real menu, prices
   and photo URLs (host photos anywhere public, e.g. the café's own
   uploads; keep each image reasonably small for fast loading).
3. **Reviews**: delete the sample reviews; approve real ones as they come.
4. Replace the sample photography on the Home/Facility pages and the hero
   copy in `src/pages/Home.tsx` / `src/pages/Facility.tsx` if the brand
   story differs. The 3D cup sleeve text is drawn in
   `src/components/Hero3D.tsx` (`sleeveTexture`).
5. Update the page `<title>` and description in `index.html`.
6. Remove the demo notices (`DemoNotice` in `src/components/bits.tsx` and
   the demo bar in `src/components/Layout.tsx`) once the content is real.
7. Custom domain later (optional, paid): buy the domain anywhere, then add
   it in Cloudflare Pages (**Custom domains**) or Netlify (**Domain
   management**); HTTPS is automatic on both. The free `*.pages.dev` /
   `*.netlify.app` address keeps working either way.

---

## Local development

```bash
npm install
npm run dev      # http://localhost:5173 — demo mode unless .env is set
npm run build    # production build into dist/
npm run preview  # preview the production build
```

To test against Supabase locally, copy `.env.example` to `.env` and fill in
your project URL and anon key. `.env` is git-ignored — never commit it.
