# How To Study This Codebase

Recommended study loop:
1. Read the project goals and major decisions first
2. Read the file reading order before diving into implementation files
3. Study one feature slice at a time
4. Compare architecture docs against actual code placement
5. Review build journal entries to see why structure changed over time

Questions to ask while studying:
- What problem does this module own?
- What logic was intentionally kept out of this file?
- Where is validation enforced?
- Where is authorization enforced?
- What would break if the feature got twice as complex?

## Answering the five questions for the core module

| Question | Answer for `src/modules/knowledge-base/service.ts` |
| --- | --- |
| What problem does this module own? | Read models for 8 screens and the 4 write workflows (save, request review, publish, comment) |
| What logic was kept out? | Role rules (in `policies.ts`), query shapes (in `queries.ts`), input shape (in `schemas.ts`), identity (in `session.ts`) |
| Where is validation enforced? | Before the service is called, in `actions.ts` with `schemas.ts`. The service trusts its `input` |
| Where is authorization enforced? | In each service function, using `getAccessContext` (`service.ts:20-35`) or `actor.memberships` |
| What breaks at twice the complexity? | `savePage` already mixes create and update, featuring, status changes, revisions, activity and tags in 106 lines (370-475). Adding archive, restore or hierarchy would need splitting |

## Hands-on exercises (no install needed)

Each exercise uses only `node` (22+) and the repo files.

1. **Policy table.** Copy the 8 functions from `policies.ts` into `scratch.mjs`. Replace the enum imports with `const PageStatus = { DRAFT: "DRAFT", … }` and remove the type annotations. Print the full role × status matrix. **Check:** your output matches the table in `../architecture/07-auth-and-permissions-notes.md`, including `canPublishPage(admin, ARCHIVED) = true`.
2. **Slug edge cases.** Copy `slugify` from `src/lib/utils.ts:21-28`. **Check:** `"Café déjà vu"` → `"caf-d-j-vu"`, `"日本語ガイド"` → `""`, `"C# & .NET"` → `"c-net"`. These are the outputs observed in this review.
3. **Renderer.** Copy `ContentRenderer`'s loop (`content-renderer.tsx:25-54`) and make it return objects. **Check:** `"# Title"` becomes a paragraph and two `- same` lines share the key `"same"`.
4. **Race on paper.** Two tabs edit the same page at version 3. Write down what each transaction reads and writes, using `service.ts:385`, `438` and `440-451`. **Check:** the second insert of `versionNumber = 4` violates `schema.prisma:120` and its transaction rolls back. If the saves are sequential instead, the second silently overwrites the first.

## Debugging scenarios

The full symptom-to-line table is in `../architecture/06-backend-services-notes.md`. Practise with these three:

| Symptom | Start at | Expected root cause |
| --- | --- | --- |
| Riley cannot open a page that her dashboard shows | `queries.ts:202-212` | Featured list ignores status |
| Search for "boundary" returns nothing for Riley, but Ava finds it | `service.ts:278-287` | The page is `IN_REVIEW`, and `canReadPage` hides it from viewers |
| A comment with 2 characters "does nothing" | `actions.ts:131-133`, `schemas.ts:16` | Validation redirect with `?error=comment`, which nothing displays |
