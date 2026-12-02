# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The single ElecTracker administrator (a Malagasy product owner), on both phone and computer. On the phone they validate a payment as soon as the Mobile Money SMS arrives; at the desk they follow activity and help users.

## Product Purpose

Run ElecTracker: validate manual Mobile Money payments, follow revenue, sign-ups, premium accounts and AI costs, and help a user (find the account, see its plan, usage and payments, change its plan). All three matter equally.

## Capabilities and Constraints

- API (unchanged): GET /admin/stats, /admin/users, /admin/users/{id}, /admin/payments, /admin/ai-usage; POST /admin/users/{id}/plan, /admin/payments/{id}/decision.
- Access: Google sign-in, ROLE_ADMIN only.
- React + Vite, no new runtime dependency; served as static files under a strict CSP (Google Identity, Google Fonts, the API).
- Amounts in Ariary, AI costs in US dollars, French formatting.

## Brand Commitments

Same family as the ElecTracker app: warm dark, amber accent, DM Sans, Space Mono for numbers only, meter rollers for key amounts. French copy, direct and sober.

## Evidence on Hand

Real data from the API only; no invented figures. Empty states say there is nothing yet.

## Product Principles

1. The next decision first: pending payments are impossible to miss.
2. Every action says what it will do before it does it, without browser dialogs.
3. Works one-handed on a phone.

## Accessibility & Inclusion

WCAG 2.1 AA contrast, visible focus, keyboard-operable dialogs, touch targets of at least 44 px, reduced motion respected.
