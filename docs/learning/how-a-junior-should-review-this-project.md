# How A Junior Should Review This Project

Review in this order:
1. Understand the intended behavior
2. Trace where data enters the system
3. Find where validation happens
4. Find where authorization happens
5. Look for business rules hiding in UI or route files
6. Check whether tests match the highest-risk behaviors

Common junior-review misses:
- focusing on style before architecture
- missing duplicated business logic
- trusting UI permission checks without server enforcement
- ignoring change cost for future features

## The six review steps applied to this repo

| Step | Where it leads in this code | What a junior typically writes | What a senior writes |
| --- | --- | --- | --- |
| 1. Intended behaviour | `docs/architecture/07` permission bullets | "Permissions look well defined." | "Review is described as a gate but `canPublishPage` (`policies.ts:31-37`) never checks status. Which is the spec?" |
| 2. Data entry | hidden inputs in `page-editor-form.tsx:31-32`, `comment-form.tsx:6-7`, `actor-switcher.tsx:15` | "Inputs are validated with Zod." | "Zod checks the shape only. `spaceSlug`, `pageId` and `returnPath` are trusted for meaning (A1, A6)." |
| 3. Validation | `schemas.ts:3-27`, `actions.ts:40-64` | "Good minimum-length messages." | "Three actions (review, publish, comment) redirect with `?error=` that no page reads, so users never see these messages." |
| 4. Authorization | `getAccessContext` `service.ts:20-35` | "Server-side checks everywhere." | "Checks are server-side but use the wrong space in `savePage`, and identity itself is self-asserted (A2)." |
| 5. Business rules in UI/routes | `app-shell.tsx:105`, `spaces/[spaceSlug]/page.tsx:48` | "Routes are thin." | "Agreed, but role logic leaked into `queries.ts:235` and `service.ts:414`/`430`, outside the tested policy module." |
| 6. Tests vs risk | 8 tests (08) | "Policies are tested." | "The tests cover the happy matrix. The admin-plus-`ARCHIVED` case, cross-space writes, races and transactions are untested." |

## Review comments you could leave, with evidence

1. `service.ts:385` - *blocking:* "After loading `page`, assert `page.spaceId === space.id`; otherwise a contributor in any space can edit pages elsewhere."
2. `actions.ts:72` - *blocking:* "Move `redirect` after the `try/catch`. Next's `redirect` throws, so the `catch` turns every successful save into an error message."
3. `service.ts:417` - *question:* "Is unpublishing on edit intended? Viewers lose the page until a republish. Consider keeping the published revision visible while a draft is pending."
4. `service.ts:404-407` - *suggestion:* "Add an `updatedAt` precondition to stop silent overwrites."
5. `queries.ts:202-212` - *suggestion:* "Filter featured pages by status for viewers, or run them through `canReadPage` the way search does."
6. `content-renderer.tsx:18` - *nit:* "Use the index in the key. Identical bullets collide."

## Common misses specific to this codebase

- Treating `ActivityEvent` as an audit log: it records actions but not before and after values, and `metadata` is never written.
- Assuming "Edit draft" edits a draft: on a published page it creates one by unpublishing.
- Assuming the `/review` `AccessDenied` branch is reachable: it is not (`service.ts:290-310` never throws `ForbiddenError`).
