# Project Goals

## Product Summary
Build a realistic team wiki / knowledge base that feels like a team-owned internal product rather than a demo app.

## Primary goals
- Support authoring, reviewing, organizing, and discovering internal knowledge
- Model realistic concerns such as permissions, drafts, publishing, and auditability
- Keep business logic reviewable and separated from UI concerns
- Create a codebase that is genuinely useful for studying architecture and AI-assisted engineering workflows

## Current implemented scope
- dashboard with workspace health and recent activity
- space-level browsing and filtering
- page detail views with a revision list (version, change summary, author, date, status; no diff/restore) and comments
- page creation and editing flow
- draft to in-review to published workflow (note: publish does not require the in-review step; see 07)
- permission-aware search
- admin visibility into users, space membership, and audit events
- demo actor switching for local exploration of permissions

## Non-goals for the first build
- Building every enterprise feature at once
- Premature microservices
- Fancy abstractions without a clear maintenance benefit
- UI polish that hides weak structure

## Quality bar
- Clear separation of concerns
- Strong naming and module boundaries
- PR-sized feature slices
- Testable service and validation layers
- Explicit documentation of major decisions and rejected options

## Constraints known so far
- Greenfield repository at start
- Product type: team wiki / knowledge base
- Preferred stack was not specified, so stack selection became part of the first architecture decision
- Local setup needed to run without third-party auth or managed infrastructure

## Implemented scope checked against the code

Each bullet in "Current implemented scope" above was traced to the code that implements it.

| Scope item | Route | Service entry point | Verdict |
| --- | --- | --- | --- |
| Dashboard with health and activity | `src/app/page.tsx` | `getDashboard` `service.ts:120-144` | Present. The "Active drafts" stats count every non-published page in the actor's spaces (`service.ts:136-140`), including pages that a viewer cannot open |
| Space browsing and filtering | `src/app/spaces/[spaceSlug]/page.tsx` | `getSpaceOverview` `service.ts:146-186` | Present. The filter is an in-memory, case-insensitive substring match on title, summary and content (`service.ts:165-172`) |
| Page detail with revisions and comments | `src/app/spaces/[spaceSlug]/pages/[pageSlug]/page.tsx` | `getPageDetail` `service.ts:188-219` | Present. Revisions appear as a list only (`page.tsx:138-152`) |
| Create and edit | `.../new/page.tsx`, `.../edit/page.tsx` | `getPageEditor` `service.ts:221-266`, `savePage` `service.ts:370-475` | Present. Has the cross-space check gap (07, A1) |
| Draft → in review → published | page detail forms | `requestReview` `service.ts:477-525`, `publishPage` `service.ts:527-596` | Present, but review is optional (`policies.ts:31-37`) |
| Permission-aware search | `src/app/search/page.tsx` | `getSearchResults` `service.ts:268-288` | Present (see 04 for caveats) |
| Admin visibility | `src/app/admin/page.tsx` | `getAdminOverview` `service.ts:312-368` | Present |
| Demo actor switching | `src/components/app/actor-switcher.tsx` | `switchActorAction` `actions.ts:27-34` | Present |

Not in scope and not present (confirmed by searching `src/`): archiving (`ARCHIVED` is never written), "changes requested" review outcomes (`CHANGES_REQUESTED`, `schema.prisma:31`, is never written), deleting pages, comments or spaces, notifications, and space or membership management screens. Membership changes only through `prisma/seed.ts`.

## Quality bar: how far the code meets it

| Quality bar item | Evidence for | Evidence against |
| --- | --- | --- |
| Clear separation of concerns | Each page route (not the layout) calls `getCurrentActor` plus one service function, e.g. `src/app/review/page.tsx:13-16` | Role checks are duplicated outside the policy module: `queries.ts:235` (`role !== "VIEWER"`) and `service.ts:414`, `service.ts:430` (`SPACE_ADMIN \|\| ADMIN` decides `isFeatured`) |
| Testable service and validation layers | Policies are pure (`policies.ts`, 61 lines) and tested | No test touches `service.ts` (638 lines) or `schemas.ts`. See 08 |
| PR-sized feature slices | Described in `docs/learning/pr-slices.md` | The repo has a single import commit, so the slice history cannot be checked |

### Goal / Check

- **Goal:** for one scope item, name the route file, the service function and the policy it relies on. **Check:** your answer matches a row of the table above, with line numbers you found yourself using `grep -n "export async function" src/modules/knowledge-base/service.ts`.
- **Goal:** prove that archiving is not a feature. **Check:** `grep -rn "ARCHIVED" src prisma/seed.ts` shows, outside `policies.test.ts`, only comparisons (`policies.ts:24`, `35`, `56`) and no assignments.
