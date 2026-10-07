# Context Engineering Notes

Good context usually includes:
- the exact feature or decision scope
- relevant files only
- constraints and non-goals
- acceptance criteria
- known risks

Good context usually excludes:
- unrelated files
- stale plans
- giant code dumps without a clear question
- vague “make it better” instructions

Current lesson:
- before code exists, the most useful context is product goals, repo state, and decision criteria

## Minimum context sets for common changes (added in review; file sizes from `wc -l`)

The notes above say "relevant files only". For this repo, that means the following:

| Change | Must include | Can exclude |
| --- | --- | --- |
| A permission rule | `policies.ts` (61), `policies.test.ts` (91), plus the role checks outside it: `queries.ts:229-270`, `service.ts:370-475` | UI components, `globals.css` (532) |
| A new write workflow | `service.ts` (638), `actions.ts` (139), `schemas.ts` (39), `schema.prisma` (179) | Read-only routes |
| Search | `queries.ts:272-320`, `service.ts:268-288`, `src/app/search/page.tsx` (72) | Editor, admin |
| Content rendering | `content-renderer.tsx` (57), the seed content in `prisma/seed.ts:128-200` | Service layer |
| Auth replacement | `session.ts` (76), `layout.tsx` (27), `actor-switcher.tsx` (29), every `getCurrentActor` call site (the 8 page routes) | Policies, which stay as they are |

The whole of `src/` plus `prisma/` is 3,950 lines (`wc -l`, `globals.css` included), so the full repo fits in one context. The lesson from A1 is that "relevant files" for a write must include the **read** path that defines ownership (`queries.ts:139-167` `findPageById`), not just the file being edited.
