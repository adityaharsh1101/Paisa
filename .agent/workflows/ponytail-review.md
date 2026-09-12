# /ponytail-review

Trigger: User types `/ponytail-review` or asks to "review for over-engineering", "what can we delete", "is this over-engineered", or "simplify review".

## What This Does

Activates `@[skills/ponytail]` in `ponytail-review` mode.

Performs a code review focused **exclusively on over-engineering** — finds what to delete:
reinvented standard library, unneeded dependencies, speculative abstractions, dead flexibility.

## Format

One line per finding:

```
<file>:L<line>: <tag> <what>. <replacement>.
```

Tags:
- `delete:` dead code, unused flexibility, speculative feature. Replacement: nothing.
- `stdlib:` hand-rolled thing the standard library ships. Name the function.
- `native:` dependency or code doing what the platform already does. Name the feature.
- `yagni:` abstraction with one implementation, config nobody sets, layer with one caller.
- `shrink:` same logic, fewer lines. Show the shorter form.

## Steps

1. Read the diff or files the user points to (or recent changes if none specified).
2. Apply the Ponytail ladder to every hunk.
3. Output one line per finding, ranked by biggest cut first.
4. End with a one-line summary: total findings, estimated lines that can be removed.

Do NOT apply fixes automatically. Report only — user decides what to act on.
