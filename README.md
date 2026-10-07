# Northstar Atlas

Northstar Atlas is a production-style internal team wiki / knowledge base built to be both usable software and a studyable codebase.

What it includes:
- Next.js App Router frontend with a modular monolith structure
- Prisma-backed persistence with a local SQLite dev database and PostgreSQL-friendly domain boundaries
- Demo actor switching so you can inspect permissions and workflow behavior without third-party auth setup
- Draft, review, publish, comment, search, and admin visibility flows
- Architecture, learning, and AI workflow docs that explain why the code is shaped this way

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the repo root. `prisma/schema.prisma:7` reads `env("DATABASE_URL")` and no `.env` or `.env.example` is committed (`.gitignore` excludes `.env`). The `db:reset` script deletes `prisma/dev.db`, and Prisma resolves SQLite `file:` paths relative to the schema file, so the matching value is:

```bash
DATABASE_URL="file:./dev.db"
```

3. Initialize the local database:

```bash
npm run db:reset
```

4. Start the app:

```bash
npm run dev
```

5. Open `http://localhost:3000`

## Verification

```bash
npm run lint
npm run test
npm run build
```

## Important notes

- The app uses SQLite locally for fast setup, but the service and domain boundaries are designed so the persistence layer can be moved to PostgreSQL later.
- On the original build machine, Prisma's normal `migrate dev` workflow hit a schema engine issue, so local setup uses the checked-in SQL bootstrap in `prisma/init.sql`.
- The docs in `docs/architecture`, `docs/learning`, and `docs/ai-workflows` are meant to be read alongside the code.

## What the code actually does (verified October 2026)

This section was added during a documentation review. Every claim cites `file:line`. "Reproduced" means the pure function was copied verbatim into a scratch file (TypeScript types removed, Prisma enums swapped for the same string values) and run with `node --test` on Node 22. "Traced" means the reviewer read the code path line by line but did not run it. Nothing in this repo was installed, built or executed: there is no `node_modules`, so `npm run test`, `lint` and `build` were **not** run in this review.

### Feature claims compared with the code

| Claim | Status | Evidence |
| --- | --- | --- |
| Draft, review, publish | Implemented, but publishing does not require a review | `canPublishPage` (`src/modules/knowledge-base/policies.ts:31-37`) never checks `pageStatus === IN_REVIEW`. Reproduced: `canPublishPage(SPACE_ADMIN, DRAFT) = true` |
| Revision history | Partly implemented | Every save (`service.ts:440-451`) and every publish (`service.ts:561-572`) writes a `PageRevision` row. The page view only lists version, summary, author, date and status (`src/app/spaces/[spaceSlug]/pages/[pageSlug]/page.tsx:138-152`). There is no diff, no view of old content and no restore |
| Comments | Implemented | `addComment` (`service.ts:598-638`), gated by `canCommentOnPage` (`policies.ts:55-57`) |
| Permission-aware search | Implemented, with caveats | Query restricted to member spaces (`queries.ts:281-287`) and re-filtered by `canReadPage` (`service.ts:278-287`). `take: 20` (`queries.ts:318`) is applied **before** that filter |
| Admin visibility | Implemented | `canAccessAdmin` (`policies.ts:59-61`) checked at `service.ts:319` |
| Markdown content | A small subset only | `ContentRenderer` handles `## `, `### ` and `- ` lines only (`src/components/ui/content-renderer.tsx:33-48`). Everything else becomes a plain paragraph |
| XSS safety of page content | Safe as written | Content is rendered as React text children. A search of `src/` finds no `dangerouslySetInnerHTML` or `innerHTML`. Reproduced: `<script>alert(1)</script>` stays a text paragraph |
| Authentication | Not present (by design) | Any visitor can become any user, including the workspace admin, through `switchActorAction` (`src/app/actions.ts:27-34`) |
| Archiving | Status exists, no code path sets it | `ARCHIVED` appears in `prisma/schema.prisma:25` and policies, but no service function writes it |

### Top findings

1. **Cross-space edit (Traced, policy layer Reproduced).** `savePage` builds the permission context from the members of `input.spaceSlug` (`service.ts:372`, `378`) but loads the page by `input.pageId` (`service.ts:384-386`). It never checks that `page.spaceId === space.id`. Both values come from hidden form fields (`src/components/app/page-editor-form.tsx:31-32`). Seeded Riley is CONTRIBUTOR in People (`prisma/seed.ts:94`) and VIEWER in Engineering (`prisma/seed.ts:88`). She can therefore edit, and implicitly unpublish (`service.ts:417`), a published Engineering page whose id she can see in the comment form (`src/components/app/comment-form.tsx:6`). Details: `docs/architecture/07-auth-and-permissions-notes.md`.
2. **A successful save probably reports "Something went wrong" (Traced, framework behaviour, not run).** `redirect()` sits inside `try` (`src/app/actions.ts:72`). Next.js implements `redirect` by throwing, and `catch` (`actions.ts:73-81`) turns that into an error state.
3. **First visit without a cookie probably throws (Traced, framework behaviour, not run).** `getCurrentActor` calls `cookieStore.set` (`src/modules/auth/session.ts:50-56`) and is called from the root layout render (`src/app/layout.tsx:15`). Next.js only lets cookies be modified in a Server Action or Route Handler.
4. **Lost updates.** `savePage` has no version check, so the last writer wins. A save to a PUBLISHED page flips it to DRAFT (`service.ts:417`), which hides it from viewers until someone republishes it.
5. **Draft titles leak to viewers on the dashboard.** `listVisibleFeaturedPages` (`queries.ts:202-226`) has no status filter. The seeded IN_REVIEW, featured page "Service Boundary Guidelines" (`prisma/seed.ts:201-202`) appears to Riley, who cannot open it.

The full findings, traces and study material are in `docs/architecture/` (files 04, 06 and 07) and `docs/learning/`.

## About these docs

These docs were expanded in a review pass. The original text was kept and corrected in place where it was wrong, for example the review "gate" and the missing `.env` step. New material is appended under headings that say whether it was reproduced or traced. Before the pass, the 28 Markdown files held 5,280 words in total (measured with `wc -w`). The after-count is given in `docs/architecture/README.md`. The `docs/ai-workflows/` files describe a build process that cannot be checked from the repository. They were only extended with material that can be checked against the code, and each says so.
