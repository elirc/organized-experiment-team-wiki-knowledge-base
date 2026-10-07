# Major Decisions Log

| ID | Stage | Status | Recommendation | Notes |
| --- | --- | --- | --- | --- |
| ADR-001 | Overall architecture and stack direction | Accepted | Next.js + TypeScript modular monolith | Accepted by default after user requested full build to proceed; decision establishes repo shape, rendering model, API boundaries, and data access path |
| ADR-002 | Domain model direction | Accepted | Space/Page/Revision/ReviewRequest/Comment/ActivityEvent core model | Prioritized realistic documentation workflow without introducing too many enterprise subdomains at once |
| ADR-003 | Auth and permissions strategy | Accepted | Local demo actor switching + server-enforced workspace and space roles | Keeps the app runnable locally while still teaching authorization boundaries |
| ADR-004 | Persistence and data access strategy | Accepted | Prisma with SQLite dev database and PostgreSQL-oriented service boundaries | Fast local setup with clear future migration path |
| ADR-005 | Testing strategy | Accepted | Lint + build + focused Vitest coverage on policy and utility logic | Emphasizes highest-risk business rules first |

## What each decision looks like in the shipped code

Every ADR was checked against the repository. The "Consequence" column records what the code shows, not what was intended.

| ADR | Where it shows in code | Consequence observed |
| --- | --- | --- |
| ADR-001 Next.js modular monolith | `package.json` (`next ^15.5.14`), `src/app/*` routes, `src/modules/*` domain | Held. There are no route handlers (`route.ts`). Every mutation is a server action in `src/app/actions.ts` (5 exported actions, lines 27, 36, 84, 103, 123) |
| ADR-002 Domain model | `prisma/schema.prisma` (10 models; `prisma/init.sql` has 10 `CREATE TABLE`) | Held. Two enum values are never written: `ARCHIVED` (`schema.prisma:25`) and `CHANGES_REQUESTED` (`schema.prisma:31`) |
| ADR-003 Demo actor switching + server roles | `src/modules/auth/session.ts`, `src/modules/knowledge-base/policies.ts` | Roles are checked on the server. Identity is chosen by the client: `switchActorAction` (`actions.ts:27-34`) accepts any user id. The write path has a cross-space hole (07, A1) |
| ADR-004 Prisma + SQLite, PostgreSQL-oriented | `schema.prisma:6` `provider = "sqlite"`; setup via `prisma/init.sql` | Search uses `contains` with no `mode` (`queries.ts:291`, `296`, `301`). SQLite `LIKE` ignores ASCII case; PostgreSQL `contains` does not. Search behaviour will change on migration (09) |
| ADR-005 Lint + build + focused Vitest | `src/lib/utils.test.ts`, `src/modules/knowledge-base/policies.test.ts` | Held as written: 8 `it` blocks with 21 `expect` calls, all on pure functions. Not run in this review (no `node_modules`) |

### Decisions the code made that the log does not record

These were found in the code. They are recorded here so a reviewer can accept or reverse them explicitly.

| Implicit decision | Evidence | Why it matters |
| --- | --- | --- |
| Editing a published page unpublishes it | `service.ts:417` sets `status` to `DRAFT` when the page was `PUBLISHED` | Viewers lose access as soon as anyone saves, until a space admin republishes |
| Slug is regenerated from the title on every save | `service.ts:400` calls `ensureUniquePageSlug(space.id, input.title, page?.id)` | Renaming a page breaks old links. There is no redirect table |
| Review is advisory, not mandatory | `policies.ts:31-37` | Space admins can publish drafts directly |
| Last writer wins | `service.ts:404-420` updates with no version or `updatedAt` precondition | Concurrent editors silently overwrite each other |
| Tags are synced outside the save transaction | `service.ts:468` runs after `$transaction` closes at `service.ts:466` | A failed tag sync leaves a saved page with stale or no tags |
