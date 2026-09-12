# Paisa — Finance for Co-founders

> Track burn, split expenses, manage startup finances. Built for teams.

## Stack
- **Next.js 14** — frontend + API routes
- **Supabase** — Postgres database + Google OAuth + Row Level Security
- **Tailwind CSS** — styling
- **Recharts** — charts
- **Vercel** — deployment
- **Razorpay** — payment gateway (India)
- **ZeptoMail** — transactional emails

---

## Integrations

### Payment Gateway (Razorpay)
- ✅ Server-side order creation
- ✅ Webhook handler with HMAC-SHA256 signature verification
- ✅ Payment verification & idempotency checks
- ✅ Auto-saves to Supabase `payments` table

### Email Service (ZeptoMail)
- ✅ EU region API (`api.zeptomail.eu`)
- ✅ Bilingual templates (EN/DE) - Superior Shiny v2.2 design
- ✅ Payment receipts, team invites
- ✅ Email logging & tracking

---

## Setup Guide

### Step 1 — Create Supabase project
1. Go to [supabase.com](https://supabase.com) → New project
2. Choose a name, set a strong DB password, pick a region close to India
3. Wait ~2 minutes for it to spin up

### Step 2 — Set up the database
1. In your Supabase dashboard → **SQL Editor**
2. Open `supabase/migrations/001_initial.sql` from this project
3. Paste the entire file → click **Run**
4. You should see "Success" — all tables, RLS policies, and seed function are created

### Step 3 — Enable Google OAuth
1. Supabase dashboard → **Authentication** → **Providers** → **Google**
2. Enable it
3. Go to [Google Cloud Console](https://console.cloud.google.com)
4. Create a new project → APIs & Services → OAuth consent screen
5. Create OAuth 2.0 credentials (Web application)
6. Add Authorised redirect URI: `https://YOUR_PROJECT_ID.supabase.co/auth/v1/callback`
7. Copy the Client ID and Client Secret back into Supabase Google provider settings

### Step 4 — Get your API keys
1. Supabase dashboard → **Settings** → **API**
2. Copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret key` → `SUPABASE_SERVICE_ROLE_KEY`

### Step 5 — Configure environment
1. Copy `.env.local` and fill in your keys:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 6 — Run locally
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### Step 7 — Deploy to Vercel
1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Add all 4 environment variables (use your production URL for `NEXT_PUBLIC_APP_URL`)
4. Deploy
5. Add your Vercel URL to Supabase → Authentication → URL Configuration → Site URL

---

## First time use
1. Visit your app → Sign in with Google
2. You'll be redirected to the onboarding page
3. Enter your startup name and your name
4. Your workspace is created with default categories and FX rates
5. Invite your co-founder via Team → Invite Member

---

## Folder structure
```
app/
  (auth)/login/         Login page
  (dashboard)/          All authenticated pages
    page.tsx            Dashboard
    transactions/       Transaction log + add modal
    reports/            P&L, charts, breakdowns
    split-ledger/       Who paid what, who owes whom
    team/               Invite and manage members
    settings/           Org name, FX rates, categories
  auth/callback/        OAuth callback handler
  onboarding/           First-time setup wizard
components/
  charts/               Recharts wrappers
  layout/               Sidebar, TopBar
  ui/                   KpiCard, Badge, Modal, Input, Select
lib/
  supabase.ts           Browser Supabase client
  supabase-server.ts    Server-side Supabase client
  types.ts              TypeScript types
  utils.ts              Formatting helpers
middleware.ts           Auth guard (protects all dashboard routes)
supabase/migrations/    Database schema
```

---

## Adding a co-founder
1. Dashboard → Team → Invite Member
2. Enter their email, set role to "Owner"  
3. They receive an invite (you'll need to wire up email sending via Supabase — see docs)
4. Once they sign in, they're in your workspace

## Customising categories
Settings → Categories — default categories are pre-loaded from your Soulamore setup.
Default categories can't be deleted, but you can add new ones.

---

## License
Private — Soulamore. Not open source.
