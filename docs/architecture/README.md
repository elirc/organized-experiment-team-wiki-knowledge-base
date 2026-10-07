# Architecture Docs

This folder tracks the evolving technical design for the team wiki / knowledge base project.

Current status:
- Product direction: team-owned internal knowledge base with strong permissions, structured content, and realistic review workflows
- Repository status: active implementation
- App status: working local application with dashboard, spaces, page editing, review/publish workflow, search, comments, and admin visibility
- First major decision: accepted

Document map:
- `00-project-goals.md`: scope, non-goals, and quality bar
- `01-major-decisions-log.md`: accepted and pending architecture decisions
- `02-options-considered.md`: important options, including rejected paths
- `03-domain-model-notes.md`: domain concepts and modeling notes
- `04-data-flow-notes.md`: request, mutation, and read-flow notes
- `05-frontend-structure-notes.md`: UI structure and client/server boundaries
- `06-backend-services-notes.md`: service-layer and backend boundary notes
- `07-auth-and-permissions-notes.md`: authentication and authorization strategy
- `08-testing-strategy-notes.md`: test pyramid and verification strategy
- `09-future-extension-risks.md`: likely scaling and change pressures

Working rule:
- Major decisions are discussed with options first, then documented here before implementation continues.
- When the user prioritizes forward progress, recommended defaults are documented explicitly before implementation continues.

## Findings index (review pass, October 2026)

| ID | Finding | Severity | Status | Where documented |
| --- | --- | --- | --- | --- |
| A1 | `savePage` checks the role in the form's space, not the page's space (`service.ts:372`, `385`) | High | Traced; policy layer Reproduced | 07 |
| A2 | No authentication: any visitor can become any user (`actions.ts:27-34`) | High if deployed; by design locally | Traced | 07 |
| A3 | Cookie written during Server Component render (`session.ts:50-56`, `layout.tsx:15`) | Possibly blocks first load | Traced; framework behaviour not run | 07 |
| A4 | Workspace admin can publish `ARCHIVED`; nobody needs review to publish (`policies.ts:31-37`) | Medium | Reproduced | 07, 03 |
| A5 | Viewers see titles of pages they cannot read (featured list, activity, counts) | Low | Traced | 07, 05 |
| A6 | `returnPath` and `redirectTo` passed unchecked to `redirect()` | Low | Traced | 07 |
| D1 | `redirect()` inside `try` in `upsertPageAction` (`actions.ts:66-81`) | Medium (wrong error after a successful save) | Traced; framework behaviour not run | 04 |
| D2 | Last writer wins; editing `PUBLISHED` reverts it to `DRAFT` (`service.ts:404-420`, `417`) | Medium | Traced | 04, 01 |
| D3 | Tag sync outside the transaction (`service.ts:468`) | Low | Traced | 04, 06 |
| D4 | Search `take: 20` before the permission filter (`queries.ts:318`) | Low | Traced | 04 |
| D5 | Publish revision snapshots pre-read content (`service.ts:567`) | Low | Traced | 03, 04 |
| D6 | Duplicate React keys for identical bullets (`content-renderer.tsx:18`) | Low | Reproduced | 05 |
| S1 | README did not mention the required `DATABASE_URL` (`schema.prisma:7`) | Setup blocker | Corrected in `README.md` | README |

Reading order for these additions: 07 (permissions), 04 (flows and races), 06 (service map and debugging), then 03, 05, 08, 09.

## About these docs

- **Method:** every `file:line` was checked with `grep -n` or `cat -n` on the real files. The pure functions in `policies.ts`, `utils.ts` and `content-renderer.tsx` (JSX replaced by objects) were copied into a scratch file and run with `node --test` on Node 22.16.0: 8 scratch tests, 8 passing. Quoted outputs are verbatim.
- **Not done:** nothing was installed, built, linted or served. The repo's own Vitest suite was not run. Claims about Next.js runtime behaviour (A3, D1) are marked as traced and should be confirmed by running the app.
- **Corrections in place:** `00` (revision list, optional review), `03` (`PageRevision`, `ReviewRequest`), `04` (tags outside the transaction, the redirect), `07` (three permission bullets), and `README.md` (the `.env` step, "this machine" wording).
- **Word counts** (`wc -w` over all 28 tracked `.md` files): before 5,280; after 16,590 (×3.1; the thinnest files grew 3.6-10.7×, the journals and options doc much less).
- **Honesty cap:** `docs/ai-workflows/*` and the journals describe a process that left no trace in this repository (it has a single import commit). Those files were extended only with material that can be checked against the code, and are labelled as such.
