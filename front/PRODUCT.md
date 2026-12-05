# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People in Argentina tracking their personal money from a phone, often one-handed and in the moment: they log an expense or income as it happens, mostly in ARS and sometimes USD/EUR, and keep part of their money in virtual wallets (Lemon, Takenos, Ripio and similar). They are real third-party users entering sensitive financial data, not a single internal operator. A maintainer role exists, but it is not the design audience.

## Product Purpose

FinanceTracking is a multi-tenant personal finance app: monthly income and expense tracking with a yearly history, budgets, savings wallets, and a dashboard with reports, in several currencies. Success is that a user can record and review their money quickly from a phone and trust what the screen tells them: the amount, the state of each movement (Pagado, Pendiente, No pagado) and where their data lives.

## Positioning

Besides the web app, a user can record and query movements by talking to an AI assistant (ChatGPT, Claude, Cursor and similar) through an MCP connection that follows the same rules and shows the same statuses as the web. A wallet app or a spreadsheet does not offer that second door into the same data. The web app and the AI door must feel like one product.

## Operating Context

- Authenticated app, mobile-first, installable as a PWA; sign-in with email and password or with a device fingerprint (passkeys).
- Frequent short sessions: add a movement, check a total, look for an old one by detail or reference.
- Data is per user and private. Currency catalog and suggested wallets are shared across users.
- User-facing text is Spanish (es-AR); identifiers are English.

## Capabilities and Constraints

- Screens: Dashboard (monthly summary, pending expenses), Ingresos, Egresos, Presupuestos, Ahorros (wallets), Conexiones IA, Cuenta. Admin screens (Users, Config) exist but are out of the current design focus.
- Movements carry amount, currency, category, detail, date, payment method, optional reference, and (expenses) a status of Pagado, Pendiente or No pagado.
- Stack is fixed by the project constitution: React + Vite + Tailwind in `/front`, Express + Sequelize + MySQL in `/back`. No new dependency without updating the active spec.
- The app still loads the global Pico.css stylesheet, which leaks element styles (dialogs, search inputs, headings, buttons); new UI work must neutralize or replace it where it conflicts.
- Business logic, tenancy, MCP and persistence are governed by specs 001-003. Spec 004 governs UI/UX/accessibility work and is active.
- Undecided: whether public sign-in, sign-up and the landing page join the redesign (spec 004 wave 3.4 is optional).

## Brand Commitments

- Name: FinanceTracking.
- The product speaks to the user in Spanish, directly and without jargon.
- No claim of regulatory status, bank-grade certification, insurance or custody may appear in the interface: the app tracks money, it does not hold it.

## Evidence on Hand

- Real screens and flows in `front/src`, specs in `specs/`, and a visual QA checklist at `specs/004-finance-tracking-ui-ux/visual-qa-checklist.md`.
- No testimonials, customer logos, usage metrics or security audits exist. Future work must not invent them.

## Product Principles

1. **Trust is clarity, not decoration.** Exact amounts, unambiguous states and visible consequences of every action earn more confidence than any styling.
2. **One hand, one thumb.** Primary actions stay reachable on a phone, and nothing the user must press is covered by other UI.
3. **Sensitive data is treated as such.** Destructive and money-changing actions are explicit, reversible when possible, and confirmed in plain language.
4. **One product, two doors.** The web app and the AI assistant show the same data, statuses and wording.
5. **Never claim what is not true.** No invented security, certification or social proof.

## Accessibility & Inclusion

WCAG 2.1 AA, `prefers-reduced-motion` respected, touch targets of at least 44px, dark mode with a user toggle, and usable by keyboard and screen reader (per spec 004).
