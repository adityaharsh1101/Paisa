# 006_2026-03-26_ANTIGRAVITY_Report_API_Security

> **Date:** March 26, 2026
> **From:** Antigravity (Project Planner & Orchestrator)
> **To:** Paisa Dev Team
> **Subject:** API Architectures, Required Tokens, and Security Posture

## Overview
As Paisa scales from a single internal tool to a multi-tenant **SaaS Execution Engine**, managing external services cleanly is critical to preventing data leaks and maintaining system reliability.

This report outlines exactly which APIs you need to provision to support the **10-Point Feature Engine**, which tokens they generate, and the strict Next.js App Router rules for securing them.

---

## 🔑 1. Required APIs & Tokens

To execute the features (Auth, Database, Payments, Emails, Growth), you need to provision the following services:

### A. Core Backend & Identity (Supabase & Google)
*Handles: Database, RLS Security, Google OAuth, Org Multi-tenancy.*
*   **Google Cloud Console**: `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (For "Sign in with Google").
*   **Supabase Project**:
    *   `NEXT_PUBLIC_SUPABASE_URL`: API Endpoint.
    *   `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Safe public key for browser requests (respects RLS policies).
    *   `SUPABASE_SERVICE_ROLE_KEY`: **CRITICAL Bypasses RLS**. Used *only* for backend admin tasks (e.g., webhook processing).

### B. Monetization & Subscriptions (Stripe)
*Handles: Payment automation, Usage/Tier structuring, Trial strategies.*
*   **Stripe Dashboard**:
    *   `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: For rendering the checkout UI securely.
    *   `STRIPE_SECRET_KEY`: **CRITICAL** For creating subscriptions and validating webhook events on the backend.
    *   `STRIPE_WEBHOOK_SECRET`: To verify that events (e.g., `invoice.paid`) actually came from Stripe.

### C. Distribution & Notifications (Resend)
*Handles: Team invitations, lifecycle email flows, product-led growth triggers.*
*   **Resend API**:
    *   `RESEND_API_KEY`: **CRITICAL** Backend key for dispatching transactional emails without spam penalties.

### D. Metrics Literacy & Observability (PostHog & Sentry)
*Handles: Activation rates, funnel metrics, error logging, quota control.*
*   **PostHog**:
    *   `NEXT_PUBLIC_POSTHOG_KEY`: Safe public key for tracking user events in real-time.
    *   `NEXT_PUBLIC_POSTHOG_HOST`: Your PostHog region endpoint.
*   **Sentry** *(Optional but recommended for "Reliability Ops")*:
    *   `SENTRY_AUTH_TOKEN`: For uploading sourcemaps.

---

## 🛡️ 2. Security Posture & Token Management

In Next.js 14 App Router, security revolves around the hard separation between the **Client** (Browser) and the **Server** (Node.js).

### Rule 1: The `NEXT_PUBLIC_` Prefix
*   **What it does:** Any token prefixed with `NEXT_PUBLIC_` is automatically injected into the browser's JavaScript bundle.
*   **What goes here:** Keys designed to be public. E.g., `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
*   **Danger:** NEVER put secret keys, database passwords, or service role keys in a variable starting with `NEXT_PUBLIC_`.

### Rule 2: Server-Only Secrets
*   **What it does:** Variables without the `NEXT_PUBLIC_` prefix (e.g., `STRIPE_SECRET_KEY`) remain strictly on the server.
*   **Where to use them:** Only in `api/` route handlers, Server Components (`.tsx` files directly fetching data), or Server Actions.
*   **Danger:** If you try to `console.log(process.env.STRIPE_SECRET_KEY)` inside a Client Component (a file with `"use client"`), it will safely return `undefined`.

### Rule 3: Schema Validation Pipeline (env.mjs)
To prevent the app from booting if a critical token is missing (fail-fast reliability), we will implement an environment schema using `zod`:
```typescript
// lib/env.ts
import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().min(1).optional(), // Optional initially
});

export const env = envSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
});
```
*This ensures any missing environment variable throws a clear build error rather than crashing randomly in production.*

---

## 🛠️ 3. Implementation Steps (Vercel & Local)

1. **Local Development (`.env.local`)**:
   *   Store all local/test keys here.
   *   Ensure `.env.local` remains inside `.gitignore` (it is already configured this way in Paisa).
2. **Production (Vercel)**:
   *   Navigate to Project Settings -> Environment Variables.
   *   Paste the production API keys identically. Vercel automatically encrypts them at rest.

### 🏁 Handoff
1. **Completed**: Mapped required third-party services to the 10-point SaaS requirements and defined strict security parameters.
2. **In-Progress**: Waiting for Supabase tokens to be manually generated by the Owner.
3. **Next Action**: Owner to create accounts on **Supabase**, **Stripe**, and **Resend**, and paste the initial sandbox variables into `.env.local`.
