# Feature Slices

Implemented slices:
- platform scaffolding and docs bootstrap
- domain schema and seeded sample workspace
- local session switching and permission policy layer
- dashboard and space browsing
- page authoring, draft saving, and revision history
- review request and publish workflow
- search and admin visibility
- lint, build, and policy-focused tests

## Where each slice lives (line counts from `wc -l`)

| Slice | Files (lines) | Entry points | Known gaps |
| --- | --- | --- | --- |
| Platform scaffolding | `package.json`, `next.config.ts` (empty config), `tsconfig.json`, `vitest.config.ts` | `npm run dev`, `db:reset` | No `.env.example` (README now documents `DATABASE_URL`) |
| Domain schema and seed | `prisma/schema.prisma` (179), `prisma/init.sql` (149), `prisma/seed.ts` (310) | `db:setup` runs `init.sql`, then the seed | Seed users are created in parallel (`seed.ts:17`), so the default actor is not deterministic |
| Session and policies | `src/modules/auth/session.ts` (76), `src/modules/knowledge-base/policies.ts` (61) | `getCurrentActor`, `can*` | A2, A3 and A4 in `../architecture/07-auth-and-permissions-notes.md` |
| Dashboard and spaces | `src/app/page.tsx` (188), `src/app/spaces/[spaceSlug]/page.tsx` (128), `app-shell.tsx` (117) | `getDashboard`, `getSpaceOverview` | Viewer sees non-readable titles (A5) |
| Authoring and revisions | `page-editor-form.tsx` (99), `new/page.tsx` (51), `edit/page.tsx` (51), `savePage` (`service.ts:370-475`) | `upsertPageAction` | A1, D1, D2 and D3 |
| Review and publish | page detail route (189), `requestReview` (`service.ts:477-525`), `publishPage` (`service.ts:527-596`), `src/app/review/page.tsx` (68) | `requestReviewAction`, `publishPageAction` | Review optional; no "changes requested" path; validation errors are invisible |
| Search and admin | `src/app/search/page.tsx` (72), `src/app/admin/page.tsx` (105), `queries.ts:272-320` | `getSearchResults`, `getAdminOverview` | D4 (20-row cut) |
| Lint, build, tests | `utils.test.ts` (23), `policies.test.ts` (91) | `npm run test` | 8 tests, all on pure functions (`../architecture/08-testing-strategy-notes.md`) |

### Slice exercise

**Goal:** for the "Review and publish" slice, list every write and whether it is transactional. **Check:** `requestReview` writes 3 rows in one transaction (`service.ts:495-524`). `publishPage` writes a page update, a revision, an `updateMany` on review requests and an activity event in one transaction (`service.ts:545-595`).
