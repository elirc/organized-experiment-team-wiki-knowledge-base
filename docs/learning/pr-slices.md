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

## Retrospective: what the "stronger reviewer" flags find in the shipped code

The slices above were described as planned. The repository shows them as one commit, so the PR boundaries cannot be checked. What can be checked is whether each slice's "stronger reviewer" concern turned out to be real.

| Slice | Concern raised above | Found in code? | Evidence |
| --- | --- | --- | --- |
| 1 | A "decision" that is still ambiguous | Yes | Review is described as a gate (`docs/architecture/03`), but the code makes it optional (`policies.ts:31-37`) |
| 2 | Missing transaction boundaries | Partly | `syncTags` and the slug loop run outside transactions (`service.ts:468`, `400`) |
| 2 | Policy duplication | Yes | `queries.ts:235`, `service.ts:414`, `service.ts:430` |
| 3 | Repeated include-heavy queries | Yes | `findActorById` re-run by each list helper (`queries.ts:19`, `170`, `196`, `230`, `273`). `findSpaceBySlug` loads all pages with content (`queries.ts:58-83`) |
| 3 | UI assumptions that bypass server permission checks | No bypass found | The UI shows buttons that the server then refuses (`spaces/[spaceSlug]/page.tsx:48`), which is safe |
| 3 | Weak form validation feedback | Yes | Only the editor shows errors. Review, publish and comment forms redirect with `?error=` that nothing reads |
| 4 | Workarounds not documented | Was partly true | `init.sql` was documented; the missing `DATABASE_URL` was not (now added to `README.md`) |

### A fifth slice this review would add

- **Purpose:** close A1, D1, D2 and A4 from the findings index in `docs/architecture/README.md`.
- **Files touched:** `src/modules/knowledge-base/service.ts`, `src/modules/knowledge-base/policies.ts`, `src/app/actions.ts`, and new DB-backed tests.
- **Reviewer focus:** does every write re-derive the space from the stored page? Is `redirect` outside every `try`? Is there an optimistic-lock precondition?
- **What a junior might miss:** that `getPageEditor` is already safe, because it loads the page by `spaceSlug` and `pageSlug` together (`queries.ts:86-92`). The editor route therefore cannot be used to find the bug. The hole is only in `savePage`, which loads by `pageId` (`service.ts:385`), so the same check is needed in any future write that accepts a `pageId`.
