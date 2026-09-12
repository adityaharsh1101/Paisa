# 007_2026-05-17_ANTIGRAVITY_ARC_IntelligenceIntegrationPlan

> **Date:** May 17, 2026  
> **From:** Antigravity (Orchestrator & Project Planner)  
> **To:** ADITYA  
> **Subject:** Codebase Standards Certification & Core Intelligence Setup (Brevo + LLM Router)

## Overview
This report documents the standard verification of the **Paisa** codebase, the restoration of essential project packages, and the architecture plan for integrating the unified intelligence layer (**Brevo Newsletter System** & **LLM Router**) aligned with the energetic orange-brand design system.

---

## 🛡️ 1. Codebase Verification & Standards Audit

Before implementing new features, the codebase was audited and restored to operational production standards:
*   **Dependency Hydration**: Discovered that `node_modules` was entirely missing. Successfully executed `npm install` to load all Next.js 14, Tailwind CSS, Supabase, and Razorpay dependencies.
*   **Compilation & Build Health**: Executed a full production build (`npm run build`).
    *   **Status**: ✅ SUCCESS
    *   **TypeScript Checks**: ✅ PASSED
    *   **Static Generation**: ✅ PASSED (16/16 pages and routes compiled smoothly)
*   **Core Assessment**: The current codebase structure adheres cleanly to the Next.js 14 App Router standards. No legacy files or scaffold folders remain.

---

## 🎨 2. Newsletter Branding & Colors (Paisa Identity)

To maintain maximum brand coherence across transactional and marketing communication, newsletters will strictly adopt Paisa's signature Tailwind color tokens:
*   **Primary Brand Color**: Vibrant Orange (`#f97316` / `brand-500` / `brand-600` `#ea580c`) representing startup momentum and co-founder energy.
*   **Background Tone**: Clean Off-White (`#fff7ed` / `brand-50`) paired with Deep Charcoal (`#7c2d12` / `brand-900`) for text readability.
*   **Typography Accent**: Space Mono style blocks for developer-finance aesthetics, combined with elegant high-impact headings matching `Syne`.

---

## 🤖 3. Core Intelligence Architecture Blueprint

### A. Centralized LLM Router (`app/api/llm/chat/route.ts`)
We will deploy a same-origin API endpoint using the **"Router-in-Router"** patterns:
*   **Features**: Uses strict `x-app-id` request headers (e.g. `paisa-splits-advisor`, `paisa-tax-chat`) to route queries dynamically.
*   **Isolation**: Safe API key isolation handled strictly server-side using secure environment variables.
*   **Models**: Failover fallback between leading LLM APIs.

### B. Brevo Communication Engine (`lib/brevo.ts`)
Replacing custom, heavy SMTP implementations with a fast API client:
*   **Templates**: Custom HTML newsletter templates featuring standard Paisa orange buttons (`#f97316`), rounded borders, and custom co-founder receipt grids.
*   **Telemetry**: Dynamic tracking inside the admin panel to view email dispatch status and success/failed counts.

---

## ✅ Completed
- [x] Restored complete node-module environment via `npm install`.
- [x] Ran static generation and TypeScript checks successfully (`npm run build`).
- [x] Verified full compliance with established Universal Reporting Protocol.
- [x] Created `reports/ADITYA/MANIFEST.md` for index registration.

## 🚧 In-Progress
- [ ] Integration of the custom `/api/llm/chat` endpoint.
- [ ] Brevo API setup and dynamic template generation.

## ⚠️ Blockers
- None. Ready to proceed with feature implementation upon authorization.

## ⏭️ Next Action
1. Provision local `.env.local` keys for Brevo & LLM Router.
2. Initialize first interactive advisor chat component in the next coding session.
