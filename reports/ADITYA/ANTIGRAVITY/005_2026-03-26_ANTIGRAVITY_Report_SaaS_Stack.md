# 005_2026-03-26_ANTIGRAVITY_Report_SaaS_Stack

> **Date:** March 26, 2026
> **From:** Antigravity (Project Planner & Orchestrator)
> **To:** Paisa Dev Team
> **Subject:** SaaS Execution Stack – Core Libraries & Installation Plan

## Overview
To execute the comprehensive **SaaS Execution Engine** and the specific **Paisa Phase 2 features** (Runway Engine, Scenario Mode, Hiring Impact Simulator, etc.), we need to upgrade the Next.js 14 baseline with specialized libraries for financial modeling, complex state management, and high-performance data grids.

Here is the precise list of packages required to fulfill the 10-point execution engine requirement without adding unnecessary accounting complexity.

---

## 📦 1. State & Scenario Modeling
*For "**Scenario Mode**", "**Hiring Impact Simulator**", and instantly recalculating runway across the app.*

- **Zustand** (`zustand`): The best, lightweight global state manager. Perfect for storing the baseline financial state and applying "What-If" scenario toggles (e.g., "delay hiring by 3 months") globally without re-rendering the entire DOM heavily.
- **Dinero.js** (`dinero.js@alpha`) or **Decimal.js** (`decimal.js`): Standard JavaScript floats `.1 + .2 = .30000000000000004` will break financial projections. We need a dedicated library for precise MRR, net burn, and runway mathematics.

## 📊 2. High-Performance Financial Tables
*For "**Smart Expense Classification Layer**" and "**Budget vs Reality Engine**".*

- **TanStack Table** (`@tanstack/react-table`): A headless UI library for building super-fast, highly filterable tables. Allows us to create custom row-level editability, expense bucketing (fixed vs variable), and deviation signal formatting without locking us into a specific UI design.

## 🎛️ 3. Founder-Friendly Interfaces (Forms & UI)
*For "**Hiring Impact Simulator** inputs", and "**Scenario Toggles**".*

- **React Hook Form** (`react-hook-form`): To handle complex conditional performance logic in forms (e.g., adding 5 different mock-hires and modifying their cost/timelines).
- **Zod** (`zod` & `@hookform/resolvers`): Schema validation to ensure expense entries and scenario inputs are strictly typed and safe.
- **Framer Motion** (`framer-motion`): For smooth "turbulence detection" animations and fluid chart updates when switching from "Reality Mode" to "Scenario Mode".
- **Radix UI Primitives** (`@radix-ui/react-slider`, `@radix-ui/react-tooltip`): For building intuitive sliders (e.g., dragging a slider to see runway burn) over standard inputs.

## 📈 4. Visualizations & Time Tracking
*For "**Runway Awareness Engine**", "**KPI Layer**" and "**Funding Timeline Planner**".*

- *(Already Installed)* **Recharts** (`recharts`): Perfect for the visual "Weather forecast for your company's money". Keeps it visually clean without getting into complex trading-style candlestick charts.
- *(Already Installed)* **Date-fns** (`date-fns`): For cohort tracking and precise funding window calculations.

---

## 🚀 Execution Command

To install these specialized financial modeling and scenario planning capabilities into Paisa, run:

```bash
npm install zustand decimal.js @tanstack/react-table react-hook-form zod @hookform/resolvers framer-motion @radix-ui/react-slider @radix-ui/react-tooltip @radix-ui/react-popover
```

---

### 🏁 Handoff
1. **Completed**: Analyzed the SaaS execution requirements and mapped them to precise Next.js React libraries.
2. **In-Progress**: Waiting for approval to install these dependencies into `package.json`.
3. **Next Action**: Run the provided installation command to prepare the codebase for Scenario and Runway feature implementation.
