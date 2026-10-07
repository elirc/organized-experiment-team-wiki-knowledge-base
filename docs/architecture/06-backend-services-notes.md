# Backend Services Notes

Implemented backend concerns:
- page lifecycle and versioning in `src/modules/knowledge-base/service.ts`
- permission checks in `src/modules/knowledge-base/policies.ts`
- read/query helpers in `src/modules/knowledge-base/queries.ts`
- session selection in `src/modules/auth/session.ts`
- audit trail persistence through `ActivityEvent`

Design principle in code:
- route handlers and server actions call service functions
- services orchestrate transactions and workflow state changes
- policy functions are pure and separately testable
- query helpers centralize expensive include graphs and read access patterns

## Service inventory (counted from `src/modules/knowledge-base/service.ts`, 638 lines)

The file has 12 exported functions and 3 private helpers. "Txn" marks whether writes run inside `prisma.$transaction`.

| Function | Lines | Policy used | Writes | Txn |
| --- | --- | --- | --- | --- |
| `getAccessContext` (private) | 20-35 | builds the context; throws `AppNotFoundError` if the actor is null | none | - |
| `ensureUniquePageSlug` (private) | 37-64 | none | none (reads in an unbounded `while (true)`) | no |
| `syncTags` (private) | 66-105 | none | Tag create, PageTag deleteMany and createMany | **no** |
| `getNavigationData` | 107-118 | none (query-level membership) | none | - |
| `getDashboard` | 120-144 | none (query-level membership) | none | - |
| `getSpaceOverview` | 146-186 | `canReadSpace`, `canReadPage` | none | - |
| `getPageDetail` | 188-219 | `canReadPage`, then computes 4 permission flags | none | - |
| `getPageEditor` | 221-266 | `canCreatePage`, `canEditPage` | none | - |
| `getSearchResults` | 268-288 | `canReadPage` per row | none | - |
| `getReviewQueue` | 290-310 | `canPublishPage` per row | none | - |
| `getAdminOverview` | 312-368 | `canAccessAdmin` | none | - |
| `savePage` | 370-475 | `canCreatePage`, `canEditPage` | Page, PageRevision, ActivityEvent (+ tags) | yes, 402-466, but tags run after it |
| `requestReview` | 477-525 | `canRequestReview` | Page, ReviewRequest, ActivityEvent | yes, 495-524 |
| `publishPage` | 527-596 | `canPublishPage` | Page, PageRevision, ReviewRequest (updateMany), ActivityEvent | yes, 545-595 |
| `addComment` | 598-638 | `canCommentOnPage` | Comment, ActivityEvent | yes, 619-637 |

## Error contract

- Two error classes exist (`src/lib/errors.ts`): `ForbiddenError` (lines 1-6) and `AppNotFoundError` (8-13).
- Read routes turn them into `notFound()` or `<AccessDenied />` (see 05). Write actions mostly do not: only `upsertPageAction` catches, and it catches **everything** (`actions.ts:73-81`).
- An unknown actor id and a missing space or page both raise `AppNotFoundError`. A missing actor is a session problem, not a 404, but routes render it as one.

## Inconsistencies a reviewer should flag

| Inconsistency | Evidence | Risk |
| --- | --- | --- |
| Two ways to derive a space role | `getAccessContext` uses `space.members` (`service.ts:28`). `getSearchResults`, `getReviewQueue` and `addComment` use `actor.memberships` (`service.ts:279`, `301`, `605`) | Fine today, but two code paths must stay in sync |
| Role logic outside `policies.ts` | `queries.ts:235` (`role !== "VIEWER"`), `service.ts:414` and `430` decide `isFeatured` | The policy tests cannot cover these |
| Page/space mismatch never checked | `savePage` 372 vs 385 | Cross-space edit (07, A1) |
| Reads outside the transaction feed writes inside it | `nextVersion` at 438 and 547; `page.content` at 567 | Version races, stale publish snapshot (04) |
| Repeated user lookups | every `queries.list*` helper calls `findActorById` again (`queries.ts:19`, `170`, `196`, `230`, `273`) | Traced: one dashboard render looks up the current user 7 times (layout `getCurrentActor` + `getNavigationData`, page `getCurrentActor` + the 4 `getDashboard` queries) |
| Unbounded includes | `findSpaceBySlug` loads every page with full content (`queries.ts:58-83`). `findPageBySpaceAndSlug` loads all revisions and comments (`queries.ts:110-125`) | Fine for seed data. Grows linearly with history |

## Debugging scenarios (symptom → line)

| Symptom | First line to read | Why |
| --- | --- | --- |
| "Something went wrong while saving this page." but the page did change | `actions.ts:72-79` | `redirect` thrown inside `try` (Traced) |
| Same message and nothing changed | `service.ts:400`, `438`, `schema.prisma:103` and `120` | Unique violation on slug or version |
| Page saved but its tags vanished | `service.ts:91-103` | `deleteMany` succeeded, `createMany` failed, no transaction |
| Viewers report a page "disappeared" | `service.ts:417` | Someone saved it, so it went from `PUBLISHED` to `DRAFT` |
| Contributor sees pages in the dashboard "Review queue" card but an empty `/review` | `service.ts:124` vs `service.ts:300-309` | The dashboard uses `listPagesNeedingReview` unfiltered (non-viewer memberships, `queries.ts:235`). `/review` keeps only pages the actor can **publish** |
| Search misses a page the user can open | `queries.ts:318` then `service.ts:278` | 20-row cut before the permission filter |
| Page URL 404s after an edit | `service.ts:400` | Slug regenerated from the new title |
| Blank error screen after "Move to review" | `actions.ts:97`, `service.ts:491` | `ForbiddenError` is not caught, and there is no `error.tsx` |
