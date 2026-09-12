# Paisa Architecture

> Comprehensive AI Agent Capability Expansion Toolkit for Paisa

---

## 📋 Overview

Paisa is a Next.js 14 application integrated with Supabase for backend services, Tailwind CSS for styling, and Recharts for data visualization.

Antigravity Kit is a modular system consisting of:
- **Specialist Agents** - Role-based AI personas
- **Skills** - Domain-specific knowledge modules
- **Workflows** - Slash command procedures

---

## 🏗️ Directory Structure

```plaintext
.agent/
├── ARCHITECTURE.md          # This file
├── agents/                  # Specialist Agents
├── skills/                  # domain skills
├── workflows/               # Slash Commands
├── rules/                   # Global Rules (GEMINI.md)
└── scripts/                 # Master Validation Scripts
```

---

## 🛠️ Tech Stack (Paisa Specific)
- **Framework**: Next.js 14 (App Router)
- **Backend**: Supabase (Auth, Database, Storage)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Visualization**: Recharts
- **Language**: TypeScript

---

## 🔄 Workflows
Invoke with `/command`.

| Command          | Description              |
| ---------------- | ------------------------ |
| `/brainstorm`    | Socratic discovery       |
| `/plan`          | Task breakdown           |
| `/create`        | Implement new features   |
| `/debug`         | Troubleshooting          |
| `/status`        | Project health check     |

---

## 📊 Project Maintenance
- Use `npm run dev` for local development.
- Adhere to the `reports/ADITYA/` protocol for all multi-agent work.
