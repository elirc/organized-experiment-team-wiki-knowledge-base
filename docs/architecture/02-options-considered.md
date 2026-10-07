# Options Considered

## ADR-001: Overall Architecture And Stack Direction

Status:
- Accepted
- Chosen by default after the user asked to proceed with building the full project rather than pausing on docs-only decision gating

### Option A: Next.js monolith with TypeScript, React, server actions / route handlers, and PostgreSQL
- What it is: one repo and one deployable web app with React frontend, server-rendered routes, backend logic in app-adjacent modules, and a relational database
- Strengths: fast path to a realistic product, strong full-stack cohesion, easier for a junior to trace files end-to-end, good fit for content-heavy apps, fewer moving parts early
- Weaknesses: app boundaries can get muddy if the team mixes UI and business logic, framework conventions can tempt people into placing too much logic close to routes
- Future pain points: untangling domain services from framework code if the team is sloppy, handling larger background workflows may require more explicit module boundaries
- When teams choose it: early-stage products and internal tools that need speed without sacrificing maintainability

### Option B: React SPA frontend plus Node API backend in the same repo
- What it is: separate frontend and backend applications with a clear API contract between them
- Strengths: stronger separation between UI and server concerns, easier future independent scaling, more explicit API review practices
- Weaknesses: more setup overhead, more boilerplate, more places for auth and validation drift, slower initial delivery
- Future pain points: duplicated types and validation if discipline slips, extra coordination cost for every medium-sized feature
- When teams choose it: orgs that already operate dedicated frontend/backend ownership or need a stable external API early

### Option C: Modular monolith with NestJS backend and React frontend
- What it is: a backend service with opinionated module structure and a separate React client, typically sharing contracts or generated types
- Strengths: strong server structure, easy to express service boundaries, good fit for complex domain logic and larger teams
- Weaknesses: heaviest initial setup of the options, more architectural ceremony before product learning starts, more moving pieces for a learner
- Future pain points: over-abstraction risk if the domain stays medium-sized, frontend/backend friction for fast iteration
- When teams choose it: backend-heavy systems, larger engineering teams, or products expected to accumulate many integration points quickly

### Option D: Document-first platform with managed backend services
- What it is: React or Next.js frontend backed by a managed content/database platform such as Supabase or Firebase for auth, storage, and data APIs
- Strengths: high speed of delivery, less infrastructure to own, convenient auth and storage primitives
- Weaknesses: domain logic can become fragmented across client, policies, SQL, and provider configuration, learning value may skew toward platform specifics
- Future pain points: portability, policy complexity, and vendor-shaped architecture decisions
- When teams choose it: prototypes, small teams optimizing for speed, or products with simpler workflow logic

## Current recommendation
- Option A, provided we enforce a clear internal service layer and do not let framework files become the domain model.

## Why this recommendation exists
- It balances realism, maintainability, and learning value
- It keeps the repo approachable for study
- It avoids premature distributed-system overhead
- It still leaves room for strong boundaries, testing, and future extraction if needed

## Final decision
- Accepted Option A: Next.js monolith with TypeScript, React, route handlers/server actions, and PostgreSQL-oriented persistence boundaries
- Additional implementation guardrail: domain logic must live in dedicated modules, not directly in `app/` route files or UI components

## Guardrail check (review pass)

The final decision above adds one guardrail: "domain logic must live in dedicated modules, not directly in `app/` route files or UI components". Checked against the code:

- Held for routes. Each of the 8 `page.tsx` files calls `getCurrentActor` plus one service function, then renders. Permission flags come from the service (`service.ts:212-217`).
- Held for UI components with two exceptions. `app-shell.tsx:105` hard-codes the Engineering space. `spaces/[spaceSlug]/page.tsx:48` shows "New page" without consulting `canCreatePage`. Both are display problems, not enforcement problems.
- Partly broken inside `src/modules`. Role rules leaked out of `policies.ts` into `queries.ts:235` and `service.ts:414`, `430` (see 06).
- The Option A weakness, "framework conventions can tempt people into placing too much logic close to routes", did show up in one place: `src/app/actions.ts` decides what to revalidate and where to redirect from unvalidated hidden fields (07, A6).
