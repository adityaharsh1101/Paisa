# /ponytail-audit

Trigger: User types `/ponytail-audit` or says "audit this codebase", "audit for over-engineering", "what can I delete from this repo", or "find bloat".

## What This Does

Activates `@[skills/ponytail]` in `ponytail-audit` mode.

Whole-repo audit for over-engineering. Like `/ponytail-review` but scans the
**entire codebase** instead of a diff — produces a ranked list of what to delete,
simplify, or replace with stdlib/native equivalents.

## Steps

1. Scan the repository structure (use `list_dir` from root).
2. Read key files: main entry points, largest JS/TS/HTML/CSS files, utility folders.
3. Apply the Ponytail ladder to each area.
4. Produce a ranked report: biggest cut first.

## Output Format

```
RANK | FILE | TAG | FINDING | ESTIMATED LINES SAVED
```

Tags:
- `delete:` dead code, unused exports, speculative feature. Replacement: nothing.
- `stdlib:` hand-rolled thing the stdlib ships. Name the function.
- `native:` dependency or custom code doing what the platform already does natively.
- `yagni:` abstraction with one implementation, config nobody sets, layer with one caller.
- `shrink:` same logic, fewer lines. Show the shorter form.

## Closing Summary

End with:
- Total findings
- Top 3 highest-impact cuts
- Estimated total lines removable

One-shot report only — does NOT apply fixes automatically.
