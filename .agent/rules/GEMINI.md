---
trigger: always_on
---

# GEMINI.md - Paisa Protocol

> This file defines how the AI behaves in the Paisa workspace.

---

## CRITICAL: AGENT & SKILL PROTOCOL
> **MANDATORY:** You MUST read the appropriate agent file and its skills BEFORE performing any implementation.

- **Selective Reading:** DO NOT read ALL files in a skill folder. Read `SKILL.md` first.
- **Rule Priority:** P0 (GEMINI.md) > P1 (Agent .md) > P2 (SKILL.md).

---

## 📥 REQUEST CLASSIFIER

| Request Type     | Trigger Keywords                           | Active Tiers           |
| ---------------- | ------------------------------------------ | ---------------------- |
| **COMPLEX CODE** | "build", "create", "implement", "refactor" | {task-slug}.md Required|
| **DESIGN/UI**    | "design", "UI", "page", "dashboard"        | {task-slug}.md Required|

---

## 🧹 Clean Code (Mandatory)
- **Code**: Concise, direct, no over-engineering.
- **Testing**: Mandatory unit and integration tests.
- **Performance**: Adhere to Core Web Vitals (2025).

---

## 📁 File Dependency Awareness
**Before modifying ANY file:**
1. Check `CODEBASE.md` → File Dependencies.
2. Update ALL affected files together.

---

## 🗺️ System Map Read
> 🔴 **MANDATORY:** Read `.agent/ARCHITECTURE.md` at session start.

---

## 🎭 Gemini Mode Mapping
- **plan**: `project-planner` (4-phase methodology)
- **edit**: `orchestrator` (Check {task-slug}.md first)

---

## 🎨 Design Rules
- Use Paisa's financial theme (Clean, Trustworthy, Modern).
- Follow Tailwind CSS v4 patterns where applicable.
