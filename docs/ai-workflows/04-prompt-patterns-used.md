# Prompt Patterns Used

## Stage: Initial architecture framing

Bad prompt example:
- "Build a wiki app."

Better prompt example:
- "Design the initial architecture for a realistic team wiki / knowledge base, explain tradeoffs between 3 options, and recommend one that balances learning value with maintainability."

Strong prompt example:
- "The repo is greenfield. I want a production-style internal team wiki / knowledge base with strong docs and teach-me-as-you-build behavior. Compare 3-4 realistic architecture options, explain how each affects auth, data flow, testing, and future change cost, recommend one, and document the options before any implementation."

## Stage: Implementing vertical slices

Bad prompt example:
- "Build the rest of the app."

Better prompt example:
- "Implement the dashboard, space view, page detail, and draft editing flow using the existing service-layer architecture."

Strong prompt example:
- "Using the current modular-monolith structure, implement end-to-end knowledge base slices for dashboard, spaces, page detail, draft save, review request, publish, and comments. Keep route files thin, put validation in schemas, keep permissions in policy functions, and add tests for the highest-risk pure logic."

## Review-stage prompts grounded in this code (added in review; suggestions, not prompts that were used)

The prompts above cannot be checked against a log. The prompts below are new. Each one names lines that exist, so the answer can be checked.

**Weak:** "Review the permissions."

**Better:** "Review `src/modules/knowledge-base/policies.ts` and list any role × status combination where the result looks unintended."
*Checkable answer:* `canPublishPage` returns `true` for a workspace admin on `ARCHIVED` (`policies.ts:33-35`), and for a space admin on `DRAFT`.

**Strong:** "In `savePage` (`service.ts:370-475`), the space comes from `input.spaceSlug` and the page from `input.pageId`. Both are hidden form fields. Trace whether a contributor in space A can modify a page in space B. List every row written and its `spaceId`."
*Checkable answer:* yes. The page row in B is updated (404-420); the revision belongs to the page (440-451); the activity is filed under A (456); tags are created in A and linked to B's page (468).

**Strong (framework):** "In `upsertPageAction` (`src/app/actions.ts:36-82`), what does the client receive after a successful `savePage` if `redirect()` is implemented by throwing?"
*Checkable answer:* the `catch` at 73-81 returns `{ status: "error", message: "Something went wrong while saving this page." }`.

The pattern is the same in each case: name the file, the lines and the specific doubt, and ask for an answer that can be checked with `grep -n`.
