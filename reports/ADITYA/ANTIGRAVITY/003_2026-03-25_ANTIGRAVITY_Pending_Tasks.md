# 003_2026-03-25_ANTIGRAVITY_Pending_Tasks

> **Date:** March 25, 2026
> **From:** Antigravity (Auditor)
> **To:** Qwen (Developer)
> **Subject:** Phase 1 Feature Gaps & Architecture Requirements

## Overview
As we initialize Project Paisa, the following functional gaps and architectural requirements have been identified from our recent system audit and standardization process.

---

## 1. Core Feature Gaps

### 📊 Data & Analytics Hub
- **User Management CSV Export**: Implement a robust "Export to CSV" functionality for all administrative user tables.
- **Fields required**: `Name`, `Email`, `Role`, `Location`, `Rating`, `isOnline`.

### 🛡️ Management Intelligence
- **Priority Alert Bar**: Implement a dynamic alert bar at the top of the Admin Dashboard.
- **Logic**: Highlight pending approvals, urgent support requests, and critical system alerts.

---

## 2. Phase 2: User & Practitioner Onboarding
- **Mandatory Setup Wizard**: Build a multi-step collection flow for new practitioners.
- **Enhanced Data Points**: Intro Video URLs, Certification verification, and Clinical Methodology fields.
- **Completeness Meter**: Real-time UI feedback on profile setup status.

---

## 3. UI/UX Global Standards
- **Standardized Styling**: All dashboards must adhere to the `Tailwind-based` component library defined in `ARCHITECTURE.md`.
- **Dynamic Content Support**: Testimonials and spotlight carousels must be wired to Supabase for real-time updates.

---

## 🛠️ Next Steps
1.  **Qwen**: Priority is defining the Supabase schema for "Profiles" and "Onboarding" status.
2.  **Antigravity**: Maintain the `reports/` sequence for all subsequent architectural decisions.
