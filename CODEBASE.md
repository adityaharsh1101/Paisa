# Paisa Codebase Overview

> High-level map of the Paisa project structure and dependencies.

---

## 🛠️ Technology Stack
- **Framework**: Next.js 14.2.3 (App Router)
- **Language**: TypeScript
- **Backend/DB**: Supabase (@supabase/ssr, @supabase/supabase-js)
- **Styling**: Tailwind CSS 3.4
- **Icons**: Lucide React
- **Charts**: Recharts
- **Date Handling**: date-fns

---

## 🏗️ Project Structure
- `app/`: Next.js App Router (Pages, Layouts, API Routes)
- `components/`: Reusable UI components
- `lib/`: Shared utilities and Supabase client
- `supabase/`: Database migrations and configuration
- `public/`: Static assets
- `.agent/`: AI Agent infrastructure and rules

---

## 🔗 Key Dependencies & Patterns
- **Supabase**: Used for both Authentication and Firestore-style data persistence (via PostgreSQL).
- **Tailwind**: Primary styling utility.
- **Lucide**: Icon library.
- **Next.js SSR**: Server-side rendering patterns preferred for data fetching.

---

## 📅 Deployment & Scripts
- `npm run dev`: Local development
- `npm run build`: Production build
- `npm run lint`: Linting checks
