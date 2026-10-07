# Review And Verification Checklists

Architecture-stage verification:
- Does each option name real strengths and real costs?
- Are future pain points called out explicitly?
- Is the recommendation tied to product needs rather than personal preference?
- Did we record the options before implementation?
- Are unresolved assumptions called out?

## Implementation-stage verification (added in review; each item traced to a real finding)

The checklist above covers only the architecture stage. These are the checks that the shipped code shows were missing. The IDs refer to the findings index in `docs/architecture/README.md`.

| Check | How to run it without installing anything | Fails today? |
| --- | --- | --- |
| Every write re-derives ownership from the stored record | Read `savePage`, `requestReview`, `publishPage`, `addComment`. Compare where the role comes from with where the row comes from | Yes, `savePage` (A1) |
| No `redirect()` inside `try` | `grep -n "redirect(" src/app/actions.ts`, then check each line against the `try` block (66-81) | Yes, line 72 (D1) |
| Redirect targets are server-controlled | `grep -n "returnPath\|redirectTo" src/app/actions.ts` | Yes (A6) |
| The policy matrix matches the intended spec | Copy `policies.ts` into a `.mjs` file and print every role × status combination with `node` | Admin + `ARCHIVED` publish is `true` (A4) |
| Content cannot inject HTML | `grep -rn "dangerouslySetInnerHTML\|innerHTML" src` | No (passes) |
| Every list a viewer sees is filtered by `canReadPage` | Compare `queries.ts:195-227` and `169-193` with `service.ts:278-287` | Yes, featured and activity (A5) |
| Setup works from a clean clone | Check that every `env(...)` in `schema.prisma` is documented | Was failing (S1). Fixed in `README.md` |
| Tests exercise the writes | `grep -rn "savePage\|publishPage" src --include=*.test.ts` | Yes, no results |
