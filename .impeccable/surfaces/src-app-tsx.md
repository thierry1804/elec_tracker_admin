---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface brief: backoffice (src/App.tsx)

Mode: Operate. Hierarchy fixed by the user ("all three matter"): pending payments first, then activity, with account search at the top of Home; user detail in a drawer. Family: ElecTracker app (warm dark, amber, DM Sans, Space Mono for numbers and references, meter rollers for the month's revenue).

No composition roll was run and there is no seed key: the user's answers fixed the hierarchy directly. This is disclosed to the user.

Constraints: same API, no new runtime dependency, strict CSP. Every action that changes money or a plan is confirmed inline and states its effect.
