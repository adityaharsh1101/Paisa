# /ponytail-debt

Trigger: User types `/ponytail-debt` or says "collect tech debt", "show shortcuts taken", "what did we defer", or "ponytail debt ledger".

## What This Does

Activates `@[skills/ponytail]` to build a **tech debt ledger** — collects deferred
shortcuts that were intentionally taken (lazy pragmatism, not sloppiness) so they can
be tracked and addressed in a future sprint.

## Steps

1. Scan recent git commits or ask the user to paste the relevant code/diff.
2. Identify places where a "good enough now" choice was made that will need revisiting:
   - Hardcoded values that will need to be configurable later
   - TODO / FIXME / HACK comments
   - Copied code instead of extracted helper
   - Missing test coverage on a quick fix
   - Deliberate skipped edge cases
3. Log each as a ledger entry.

## Output Format

```
ID   | FILE         | DEBT TYPE    | DESCRIPTION                    | PRIORITY
D001 | auth.js:L45  | hardcoded    | Timeout is hardcoded to 5000ms | low
D002 | login.html   | no-test      | Google OAuth flow untested     | medium
```

## Debt Types

- `hardcoded` — value that should eventually be configurable
- `no-test` — intentionally skipped test coverage
- `copy-paste` — duplicated logic that should be extracted
- `yagni-deferred` — feature stub left for "later"
- `todo` — explicit TODO/FIXME in code
- `edge-case` — known edge case not yet handled

End with a count by priority (high / medium / low).
