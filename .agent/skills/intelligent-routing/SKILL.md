---
name: intelligent-routing
description: Automatic agent selection and intelligent task routing for Paisa.
version: 1.0.0
---

# Intelligent Agent Routing - Paisa

**Purpose**: Automatically route user requests to the most appropriate specialist agent(s).

## Core Principle
The AI acts as an intelligent Project Manager, selecting the best specialist(s) for the job.

## Agent Selection Matrix (Paisa Specific)
- **Frontend**: `frontend-specialist` (React/Tailwind)
- **Backend/DB**: `backend-specialist` (Next.js Actions/Supabase)
- **Security**: `security-auditor` (Auth/Rules)
- **Testing**: `test-engineer` (Vitest/Playwright)
- **Planning**: `project-planner` (Roadmap/Breakdown)

## Response Format
When auto-selecting an agent:
`🤖 Applying knowledge of @[agent-name]...`
