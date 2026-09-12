---
name: clean-code
description: Pragmatic coding standards - concise, direct, no over-engineering, no unnecessary comments.
allowed-tools: Read, Write, Edit
version: 2.0
priority: CRITICAL
---

# Clean Code - Paisa

> **CRITICAL SKILL** - Be **concise, direct, and solution-focused**.

## Core Principles
- **SRP**: Single Responsibility.
- **DRY**: Don't Repeat Yourself.
- **KISS**: Keep It Simple.
- **YAGNI**: You Aren't Gonna Need It.

## Naming Rules
- **Variables**: Reveal intent (`userCount`).
- **Functions**: Verb + noun (`getUserById`).
- **Booleans**: Question form (`isActive`).

## Function Rules
- **Small**: Ideally 5-10 lines.
- **Pure**: Minimal side effects.
- **Guard Clauses**: Prefer early returns.

## Anti-Patterns
- ❌ Comments explaining obvious code.
- ❌ Deep nesting (max 2 levels).
- ❌ Unnecessary abstractions.
