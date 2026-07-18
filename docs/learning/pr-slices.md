# PR Slices

Planned review slices:

## Slice 1: Docs And Architecture Bootstrap
- Purpose: establish goals, decision logs, and study guides before implementation
- Files touched: `docs/architecture/*`, `docs/learning/*`, `docs/ai-workflows/*`
- Main risks: shallow docs, architecture drift, fake certainty before decisions are made
- Reviewer focus: do the docs capture real tradeoffs and pending decisions clearly?
- Likely follow-up tasks: choose stack, define domain model, scaffold app
- What a junior reviewer might miss: that documenting rejected options reduces future thrash
- What a stronger reviewer would flag: any “decision” that is actually still ambiguous

## Slice 2: Platform And Domain Foundation
- Purpose: establish runtime, schema, seed data, session model, permissions, and service boundaries
- Files touched: `package.json`, `prisma/*`, `src/lib/*`, `src/modules/auth/*`, `src/modules/knowledge-base/*`
- Main risks: muddy boundaries, overgrown service file, weak permission design, tooling mismatch
- Reviewer focus: do policies stay pure and do services own transitions instead of UI/routes?
- Likely follow-up tasks: route implementation and page workflows
- What a junior reviewer might miss: that seeded data is part of the product-learning experience, not just setup noise
- What a stronger reviewer would flag: missing transaction boundaries or policy duplication

## Slice 3: Knowledge Base Product Flows
- Purpose: deliver the actual dashboard, spaces, page detail, edit flow, review workflow, search, and admin screens
- Files touched: `src/app/*`, `src/components/app/*`, `src/components/ui/*`
- Main risks: business logic leaking into route files, inconsistent permission display, weak form validation feedback
- Reviewer focus: are routes still thin and are actions delegating rather than orchestrating?
- Likely follow-up tasks: notifications, richer editor, integration tests
- What a junior reviewer might miss: route simplicity is deliberate because the real complexity is pushed into services
- What a stronger reviewer would flag: repeated include-heavy queries or UI assumptions that bypass server permission checks

## Slice 4: Hardening And Study Materials
- Purpose: make the repo runnable, verifiable, and teachable
- Files touched: `README.md`, docs folders, `*.test.ts`, setup scripts
- Main risks: docs drift, tests that cover only easy helpers, hiding toolchain workarounds
- Reviewer focus: do the docs describe the actual repo, and are the tests aimed at risk rather than convenience?
- Likely follow-up tasks: integration testing, auth provider swap, search indexing
- What a junior reviewer might miss: operational setup notes are part of production quality
- What a stronger reviewer would flag: any workaround that is not documented clearly
