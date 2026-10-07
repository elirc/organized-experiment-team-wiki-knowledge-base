# File Reading Order

Initial reading order for a greenfield repo:
1. `docs/architecture/00-project-goals.md`
2. `docs/architecture/01-major-decisions-log.md`
3. `docs/architecture/02-options-considered.md`
4. `docs/learning/build-journal.md`
5. `docs/ai-workflows/decision-journal.md`

Recommended reading order now that implementation exists:
1. `README.md`
2. `docs/architecture/01-major-decisions-log.md`
3. `src/app/layout.tsx`
4. `src/modules/auth/session.ts`
5. `src/modules/knowledge-base/policies.ts`
6. `src/modules/knowledge-base/queries.ts`
7. `src/modules/knowledge-base/service.ts`
8. `src/app/actions.ts`
9. One route slice end-to-end, such as `src/app/spaces/[spaceSlug]/pages/[pageSlug]/page.tsx`
10. `prisma/schema.prisma`

Why this order works:
- it starts from architecture and shell
- then it moves into session and permissions
- then it traces data access and orchestration
- only after that does it study route composition

## What to look for at each step

| Step | File (lines) | Look for | Question to answer before moving on |
| --- | --- | --- | --- |
| 3 | `src/app/layout.tsx` (27) | Line 15: the actor is resolved on every request. Line 16: the full actor list goes to the client | Why can every visitor see every user's name? |
| 4 | `src/modules/auth/session.ts` (76) | Fallback to the first user (33-44); cookie written in render (50-56); `setCurrentActor` trusts any id (61-76) | What stops me from becoming Ava? (Nothing: 07, A2) |
| 5 | `src/modules/knowledge-base/policies.ts` (61) | `canReadPage` (39-53), `canPublishPage` operator precedence (31-37) | Is `authorId` used anywhere? (No) |
| 6 | `src/modules/knowledge-base/queries.ts` (320) | Each list helper re-loads the actor; `listPagesNeedingReview` filters `VIEWER` inline (235); `searchPages` `take: 20` (318) | Which queries filter by page status, and which only by space? |
| 7 | `src/modules/knowledge-base/service.ts` (638) | `getAccessContext` (20-35); `savePage` (370-475); the three transactions | Which reads happen outside the transactions that use them? |
| 8 | `src/app/actions.ts` (139) | `redirect` inside `try` (72); actions with no `catch` (84-139) | What does the user see when `requestReview` throws? |
| 9 | `src/app/spaces/[spaceSlug]/pages/[pageSlug]/page.tsx` (189) | Error mapping (26-36); permission-driven forms (50, 92, 114, 180) | Which hidden inputs does this page emit? |
| 10 | `prisma/schema.prisma` (179) | The six uniqueness constraints (37, 56, 76, 103, 120, 155) | Which race does each one turn into an error? |

Optional step 11: `src/components/ui/content-renderer.tsx` (57) explains the content format and why it is XSS-safe.
