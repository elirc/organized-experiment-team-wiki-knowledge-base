# Data Flow Notes

Implemented data flows:

## Page read
- App route loads current actor from the auth/session module
- Route asks the knowledge-base service for page detail
- Service loads page data and membership data through query helpers
- Policy functions decide whether the actor can read the page
- Route renders a permission-aware page detail view

## Draft save
- Form submits to a server action
- Server action validates input with Zod
- Service checks space and page permissions
- Service saves the current page state, records a revision, and emits an activity event inside one transaction; tags are re-synced after the transaction commits, outside it
- Route cache is revalidated and a redirect to the page is attempted (correction: the redirect is called inside a try/catch that likely swallows it - see trace below)

## Request review
- Server action validates the request note
- Service transitions the page from `DRAFT` to `IN_REVIEW`
- Review request and audit event records are created in the same workflow

## Publish
- Server action validates publish summary
- Service enforces publish authority
- Page status changes to `PUBLISHED`
- Pending review requests are resolved
- A new revision and activity event are written

## Search
- Search route captures the query string
- Service queries candidate pages from accessible spaces
- Results are filtered again through permission logic before render

## Traced flows with line numbers

The flows above were traced through the code. Line numbers refer to the files named in each step. None of these flows were executed in this review, because no dependencies are installed.

### Draft save, end to end

1. `PageEditorForm` posts hidden `spaceSlug` and `pageId` plus the visible fields (`src/components/app/page-editor-form.tsx:30-32`) to `upsertPageAction` through `useActionState` (`page-editor-form.tsx:24-27`).
2. `upsertPageAction` (`src/app/actions.ts:36`) reads the strings with `getString` (`actions.ts:22-25`) and validates them with `pageEditorSchema.safeParse` (`actions.ts:40-49`). Minimums come from `schemas.ts:6-9`: title 4, summary 12, content 40, change summary 4. Text is trimmed.
3. When validation fails, field errors come back for title, summary, content and changeSummary (`actions.ts:51-64`). `tagNames` errors are never mapped, but `z.string().default("")` (`schemas.ts:10`) cannot fail anyway.
4. `getCurrentActor()` (`actions.ts:67`), then `savePage` (`actions.ts:68`). Step by step inside `savePage` (`service.ts:370-475`):
   - 371-376: load the actor and the space **named by the form**. If either is missing, `AppNotFoundError`.
   - 378-382: build the context from that space's members and require `canCreatePage`.
   - 384-398: load the page by `input.pageId` and require `canEditPage`. **No check that the page belongs to that space** (07, A1).
   - 400: `ensureUniquePageSlug`. Reads happen in a loop **outside** any transaction (`service.ts:37-64`).
   - **402: transaction opens.** 403-436 update or create the page. 438 computes `nextVersion` from the stale `page.revisions`. 440-451 write the revision. 453-463 write the activity event. **466: transaction commits.**
   - 468: `syncTags`, **outside the transaction**. It runs `findFirst` and `create` per tag in parallel (`service.ts:68-89`), then `deleteMany` (91-95), then `createMany` (98-103). These are four independent statements with no transaction.
5. Back in the action: `revalidatePath` twice (`actions.ts:70-71`), then `redirect(...)` (`actions.ts:72`) **inside the `try`**.

**Failure leftovers**

| Fails at | Database state afterwards | What the user sees |
| --- | --- | --- |
| Slug loop (400) or anything before 402 | Nothing written | "Something went wrong while saving this page." (`actions.ts:79`), or the `ForbiddenError` message (`actions.ts:77-78`) |
| Inside the transaction (402-466), e.g. a unique violation on `[spaceId, slug]` or `[pageId, versionNumber]` | Rolled back. Nothing written | Generic error message |
| `syncTags` (468), e.g. two saves creating the same new tag hit `Tag @@unique([spaceId, name])` | Page, revision and activity are **committed**. Tags may be the old set or, if `createMany` failed after `deleteMany`, **empty** | Generic error message, even though the save succeeded |
| `redirect` at 72 | Everything committed | Traced, framework behaviour: Next.js `redirect()` signals by throwing, the `catch` at 73-81 catches that, and because it is not a `ForbiddenError` the form shows "Something went wrong while saving this page." The save itself succeeded |

### Request review and publish

- `requestReviewAction` (`actions.ts:84-101`) → `requestReview` (`service.ts:477-525`). The policy at 491 requires `DRAFT`. **Transaction 495-524**: page → `IN_REVIEW` (496-504), `ReviewRequest PENDING` (506-513), activity (515-523). All or nothing.
- `publishPageAction` (`actions.ts:103-121`) → `publishPage` (`service.ts:527-596`). Policy at 541. **Transaction 545-595**: page → `PUBLISHED` with timestamps (549-559), revision copied from the pre-read `page` (561-572), every `PENDING` request → `APPROVED` (574-584), activity (586-594).
- Neither action catches errors. A `ForbiddenError` or `AppNotFoundError` reaches Next's error handling, and there is no `error.tsx` anywhere under `src/app`. Validation failures redirect to `${returnPath}?error=...` (`actions.ts:93`, `112`), but no route reads an `error` search param (`grep -rn "error=" src` finds only the actions).

### Concurrent edits and lost updates

| Scenario | What happens | Evidence |
| --- | --- | --- |
| A and B open the editor, A saves, then B saves | B's content overwrites A's without warning. Both revisions exist (vN+1 and vN+2), so A's text can still be found in the history table but not in the UI | No precondition in `tx.page.update` `where` (`service.ts:405-407`) |
| A and B submit at the same moment | Both read the same latest version (`service.ts:438`). The second transaction to insert hits `PageRevision @@unique([pageId, versionNumber])` and rolls back | `schema.prisma:120`, `init.sql:145` |
| Edit while `IN_REVIEW` | Allowed (`canEditPage` only excludes `ARCHIVED`, `policies.ts:23-25`). The status stays `IN_REVIEW`, so the reviewer may publish text they never read | `service.ts:417` |
| Edit lands between a publish's read and its update | The page row is marked `PUBLISHED` with the new content. The publish revision stores the old content | `service.ts:528` read, `service.ts:567` copy |

### Search, line by line

1. `/search?q=...`: the route trims `q` and skips the query when it is empty (`src/app/search/page.tsx:17-18`).
2. `searchPages` (`queries.ts:272-320`): non-admins are restricted to `spaceId in memberships` (281-287). An `OR` of `contains` on title, summary and content (288-304), newest first, **`take: 20`** (318).
3. `getSearchResults` (`service.ts:268-288`) re-applies `canReadPage` per row. Viewers lose drafts here, **after** the 20-row cut. A viewer can therefore get fewer than 20 results even when more readable matches exist.
4. Case sensitivity depends on the database. On SQLite, Prisma `contains` maps to `LIKE`, which ignores case for ASCII only. The space-level filter is different: it lowercases both sides in JavaScript (`service.ts:165-169`), so the two search boxes can disagree on non-ASCII text.
5. There is no ranking, highlighting or index. Content is scanned in full on every query.
