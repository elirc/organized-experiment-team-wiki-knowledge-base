# Learning Docs

This folder explains how to study the codebase like an engineer rather than just reading random files.

Themes:
- understanding boundaries
- following data flow
- reviewing realistic PR slices
- learning how requirements shape architecture
- learning how to collaborate effectively with AI

## Study map

| If you want to learn... | Read | Then verify in code |
| --- | --- | --- |
| How a request becomes a permission decision | `file-reading-order.md` steps 3-7 | `service.ts:20-35` (`getAccessContext`) and `policies.ts` |
| How a write is made atomic, and where it is not | `../architecture/04-data-flow-notes.md` | `service.ts:402-466` vs `service.ts:468` |
| How to review like a senior engineer | `how-a-junior-should-review-this-project.md` | the findings index in `../architecture/README.md` |
| How the build was planned | `build-journal.md`, `pr-slices.md` | the "claims vs code" sections at the end of each |

## Goal / Check ladder

Work through these in order. Each check can be done with `grep -n`, `cat -n`, or by copying a pure function into a scratch `.mjs` file and running `node --test`.

1. **Goal:** find where the current user comes from. **Check:** `src/modules/auth/session.ts:16-59`, cookie name `kb-actor-id` (line 6).
2. **Goal:** find the single function that turns memberships into a role. **Check:** `getAccessContext`, `service.ts:20-35`.
3. **Goal:** predict `canReadPage` for a VIEWER on an `IN_REVIEW` page. **Check:** `false` (`policies.ts:52`).
4. **Goal:** name every table written when a page is saved. **Check:** Page, PageRevision and ActivityEvent inside the transaction; Tag and PageTag after it (`service.ts:402-468`).
5. **Goal:** find the line that unpublishes a page on edit. **Check:** `service.ts:417`.
6. **Goal:** find the cross-space hole yourself before reading 07. **Check:** you compare `service.ts:372` with `service.ts:385`.
7. **Goal:** explain why page content cannot run a `<script>`. **Check:** `content-renderer.tsx` only ever emits text children, and `grep -rn dangerouslySetInnerHTML src` returns nothing.
