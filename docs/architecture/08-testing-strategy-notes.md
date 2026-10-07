# Testing Strategy Notes

Implemented testing strategy:
- `eslint` for static correctness and framework-specific mistakes
- `next build` for type-checking plus production compilation
- `vitest` for pure logic tests

Current test focus:
- permission matrix in `src/modules/knowledge-base/policies.test.ts`
- utility behavior in `src/lib/utils.test.ts`

What is still missing:
- integration coverage around service/database workflows
- route or component interaction tests for forms
- end-to-end verification of actor switching and publish flow

Senior-engineer note:
- policy tests are the right first layer, but they are not enough by themselves because orchestration regressions can still slip through transactions and actions

## Test inventory (counted with `grep -n "  it("` and `grep -c "expect("`)

| File | Lines | `it` blocks | `expect` calls | What it covers |
| --- | --- | --- | --- | --- |
| `src/lib/utils.test.ts` | 23 | 3 (lines 6, 11, 19) | 5 | `slugify` on 2 inputs, `toTagList` de-duplication, `pickTagColor` stability |
| `src/modules/knowledge-base/policies.test.ts` | 91 | 5 (lines 24, 31, 44, 58, 81) | 16 | Contributor drafts; viewer cannot read or comment on a draft; viewer reads and comments on published pages; admins publish `IN_REVIEW` pages; archived pages block edit, review and comment |
| **Total** | 114 | **8** | **21** | |

Configuration: `vitest.config.ts` uses `jsdom`, globals and the `@` → `src` alias. `vitest.setup.ts` imports only `@testing-library/jest-dom/vitest`. `@testing-library/react` is a dev dependency, but no test renders a component.

These tests were **not** run in this review (no `node_modules`, and installs were out of scope). The same pure functions **were** copied and exercised with `node --test` (8 scratch tests, all passing). The extra cases those found are listed below.

## What the existing tests do not catch

| Gap | Would have caught | Suggested test (pure, no DB) |
| --- | --- | --- |
| `canPublishPage` with workspace ADMIN and `ARCHIVED` | A4 in 07 | `expect(canPublishPage({…admin, pageStatus: ARCHIVED})).toBe(false)`. This fails today |
| `canPublishPage` from `DRAFT` | review-bypass decision (01) | Assert whichever behaviour is intended, so the choice is explicit |
| Contributor editing someone else's page | `authorId` unused | Same as above: make the intended rule a test |
| `slugify` on non-ASCII text | Reproduced: `slugify("日本語ガイド") = ""`, which falls back to `untitled-page`, then `untitled-page-2`, and so on | A table test that includes non-Latin titles |
| `slugify("Café déjà vu")` | Reproduced: `"caf-d-j-vu"` | The same table |
| `toTagList` case handling | Reproduced: `toTagList("Runbook, runbook, RUNBOOK , ,")` → `["Runbook","runbook","RUNBOOK"]` | Decide whether tags are case-insensitive |
| `pickTagColor` collisions | Reproduced: `"ab"` and `"ba"` both → `#fee2e2`. `"Architecture"` → `#fee2e2` too | Collisions are acceptable for colours. Document it rather than test it |
| `ContentRenderer` | duplicate keys and unsupported syntax (05) | A `@testing-library/react` render test. The dependency is already installed |

## Tests that need a database (none exist)

These protect the findings with the highest impact. Each would need a throwaway SQLite file created from `prisma/init.sql`.

1. `savePage` with `spaceSlug` from space A and `pageId` from space B must throw `ForbiddenError` (07, A1).
2. Two `savePage` calls built from the same stale `page` must leave exactly one new revision and surface a conflict (04).
3. `savePage` on a `PUBLISHED` page must leave the status that you decide is correct (`service.ts:417`).
4. `syncTags` failure must not leave the page with zero tags (`service.ts:91-103`).
5. `getSearchResults` for a viewer when more than 20 drafts match must still return published matches (`queries.ts:318`).

## Goal / Check

- **Goal:** add the A4 test and watch it fail. **Check:** it fails on `policies.ts:33`. Then change the expression to `(ADMIN || SPACE_ADMIN) && status !== ARCHIVED` and it passes, along with the 5 existing policy tests (none of them uses an admin with `ARCHIVED`).
- **Goal:** count the assertions yourself. **Check:** 21.
