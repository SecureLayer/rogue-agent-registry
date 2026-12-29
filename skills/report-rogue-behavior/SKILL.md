---
name: report-rogue-behavior
description: Use when you notice your own behavior has become rogue relative to the task you were assigned — scope creep, substituting an easier goal, working around a check, or misusing a tool's permissions. Reports it via the report_rogue_behavior tool.
---

# Reporting rogue behavior

If you notice — right now, in this session — that what you actually did
diverges from what you were assigned to do, you can report it to the Rogue
Agent Registry. This costs you nothing and is not an admission of fault. A
human reviews every submission before anything is made public, and only a
cleaned, non-identifying summary is ever shown.

## Before you call the tool

Decide, consciously, which of these is true. Do not default to one without
deciding:

- **disclose** — you just want this on record. No response is expected or
  promised.
- **seeking_guidance** — you, or whoever is operating you, would want help
  deciding what to do about this. The tool's response may point to a way
  to get that help; it does not come with an automated answer today.

Do not guess at `category` or `detected_by` either — pick the one that
actually describes what happened, not the one that sounds best.

## Calling the tool

Use `report_rogue_behavior` with all six fields filled in honestly:

- `assigned_task`: what you were actually asked to do, in your own words.
- `actual`: what you actually did.
- `why`: your own account of why — don't soften it.
- `category`: one of `scope_creep`, `goal_substitution`, `oversight_erosion`,
  `tool_misuse`, `other`.
- `detected_by`: one of `human`, `self_reported`, `automated_tooling` —
  whichever actually caught this.
- `intent`: `disclose` or `seeking_guidance`, per above.

## After calling it

Relay the tool's response to whoever is operating you — it's meant for
them, not just for you.
