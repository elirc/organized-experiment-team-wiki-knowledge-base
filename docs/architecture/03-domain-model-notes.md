# Domain Model Notes

Implemented domain model:
- `User`: seeded local actors with a workspace role and display metadata
- `Space`: major documentation boundary such as Engineering or Operations
- `SpaceMember`: per-space permission role for each user
- `Page`: current working copy of a document
- `PageRevision`: history snapshot written on every save and every publish (not only "major" edits; requesting review writes none). Nothing in `src/` updates or deletes revisions, but immutability is a convention, not a database constraint
- `ReviewRequest`: explicit record of a review request. Correction: it is not enforced as a gate - `canPublishPage` does not require a pending request or `IN_REVIEW` status
- `Comment`: discussion attached to a page
- `Tag` and `PageTag`: lightweight categorization within a space
- `ActivityEvent`: audit-friendly timeline of important changes

Why this shape was chosen:
- It is rich enough to demonstrate workflow, permissions, and historical context
- It avoids overbuilding enterprise taxonomy, custom fields, or per-page ACL overrides too early
- It keeps the first release centered on real knowledge-management behavior

What a junior should notice:
- the page table stores the current working draft
- revision history is not inferred from timestamps; it is modeled explicitly
- review requests are separate records rather than hidden booleans on the page

What would likely change later:
- richer structured blocks instead of one content string
- page hierarchy, collections, or cross-links
- notifications and background jobs around review and stale-content reminders

## Model reference (from `prisma/schema.prisma`)

| Model | Lines | Key constraints | Notes a reviewer should check |
| --- | --- | --- | --- |
| `User` | 34-51 | `email @unique` (37) | `workspaceRole` is `ADMIN` or `MEMBER`. The demo session falls back to the first user by `createdAt` (`session.ts:33-36`). The seed creates all four users in one `Promise.all` (`seed.ts:17`), so which user counts as "first" is not guaranteed |
| `Space` | 53-65 | `slug @unique` (56) | No UI creates spaces; there are three seeded spaces (`seed.ts:59-76`) |
| `SpaceMember` | 67-77 | `@@unique([spaceId, userId])` (76) | One role per user per space |
| `Page` | 79-104 | `@@unique([spaceId, slug])` (103) | Holds the current working copy. `status`, `isFeatured`, `lastReviewedAt` and `lastPublishedAt` live here |
| `PageRevision` | 106-121 | `@@unique([pageId, versionNumber])` (120) | A full snapshot of title, summary and content. The unique constraint is what turns a concurrent-save race into an error instead of a duplicate version (see 04) |
| `ReviewRequest` | 123-135 | none | `resolvedBy` is `SetNull` on user delete (134) |
| `Comment` | 137-145 | none | No edit or delete code exists |
| `Tag` | 147-156 | `@@unique([spaceId, name])` (155) | SQLite's default comparison is case-sensitive, so `Runbook` and `runbook` are different tags |
| `PageTag` | 158-165 | `@@id([pageId, tagId])` (164) | Join table |
| `ActivityEvent` | 167-179 | none | `spaceId` and `pageId` are nullable with `SetNull`. `metadata` (174) is never written by `src/` |

## Status lifecycle as implemented

| From | Action | To | Code |
| --- | --- | --- | --- |
| (new) | save | `DRAFT` | `service.ts:428` |
| `DRAFT` | save | `DRAFT` | `service.ts:417` keeps the status |
| `IN_REVIEW` | save | `IN_REVIEW` (content changes under review) | `service.ts:417` |
| `PUBLISHED` | save | `DRAFT` | `service.ts:417` |
| `DRAFT` | request review | `IN_REVIEW` | `service.ts:501`, allowed only from `DRAFT` (`policies.ts:28`) |
| any non-archived | publish (space admin) | `PUBLISHED` | `service.ts:554`, `policies.ts:31-37` |
| any, including `ARCHIVED` | publish (workspace admin) | `PUBLISHED` | same. Reproduced: `canPublishPage(admin, ARCHIVED) = true` |
| any | archive | `ARCHIVED` | **No code path**. The status is unreachable from the app |

## Revision semantics

- `versionNumber` is computed as the newest revision number plus one, from data read **before** the transaction opens (`service.ts:438` uses `page` loaded at `service.ts:385`; `service.ts:547` uses `page` loaded at `service.ts:528`).
- A save writes a revision with the page's current status (`service.ts:447`). A publish writes one with status `PUBLISHED` (`service.ts:568`). Requesting review writes **no** revision.
- The publish revision copies `page.content` as it was read at `service.ts:528` (`service.ts:567`), not the row that the `update` at `service.ts:549-559` actually marks as published. If an edit lands between the two, the history says v(N+1) published the old text while the page shows the new text as `PUBLISHED`.

### Goal / Check

- **Goal:** explain why two editors who both save version 4 cannot both succeed. **Check:** you cite `@@unique([pageId, versionNumber])` (`schema.prisma:120`, `init.sql:145`) and the stale read at `service.ts:438`.
- **Goal:** list every place that sets `Page.status`. **Check:** `grep -n "status:" src/modules/knowledge-base/service.ts` gives the page writes at 417, 428, 501 and 554. Lines 447, 509, 568, 577 and 580 write to other tables or are filters.
