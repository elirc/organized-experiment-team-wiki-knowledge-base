# Future Extension Risks

Risks we should design against early:
- permissions becoming scattered across UI, handlers, and queries
- page hierarchy and navigation becoming hard to evolve
- versioning and drafts being bolted on after CRUD is built
- search concerns leaking into every feature instead of being isolated
- a framework-driven folder layout obscuring domain boundaries
- documentation drifting behind code if we do not update it during each stage

Risks still present after implementation:
- local demo auth is useful for learning but not production-ready identity
- SQLite setup is intentionally local-first and should not be mistaken for final production infrastructure
- search is still direct database text filtering, not an indexed search service
- comments and review workflow do not yet trigger notifications
- page content is still a single markdown-like string rather than structured rich content blocks

## Risks grounded in the current code

Each risk above was checked against the code. The table adds the concrete lines that would have to change, and what would break first.

| Risk | Current code | What breaks first when it grows |
| --- | --- | --- |
| Moving to PostgreSQL | `schema.prisma:6` is `sqlite`. Search uses `contains` with no `mode: "insensitive"` (`queries.ts:291`, `296`, `301`) | Search becomes case-sensitive. The space filter (`service.ts:165-169`) stays case-insensitive, so the two search boxes disagree |
| Moving to PostgreSQL: setup | Schema applied with `prisma db execute --file prisma/init.sql` (`package.json` `db:setup`), and there is no `prisma/migrations/` | `init.sql` is SQLite DDL (`DATETIME`, `TEXT` enums). There is no migration history to replay against PostgreSQL |
| Page count per space | `findSpaceBySlug` includes every page with full content on every space view and every save (`queries.ts:58-83`, called at `service.ts:149`, `224`, `372`) | Space page and save latency grow with the space |
| Revision and comment history | `findPageBySpaceAndSlug` loads all revisions and comments (`queries.ts:110-125`) | Page detail payload grows without limit |
| Real identity | `session.ts` is the only identity source | The policy layer can stay. `switchActorAction` and the fallback in `getCurrentActor` (`session.ts:33-44`) must go, along with the actor list in the layout (`layout.tsx:16`) |
| Archiving | `ARCHIVED` is checked in 3 policies but set nowhere | Adding an archive action exposes A4 (an admin can republish) |
| Page hierarchy and links | Slugs regenerate on title change (`service.ts:400`) | Any cross-link or bookmark breaks on rename. A stable id-based URL or a slug-history table would be needed first |
| Concurrent editors | No optimistic lock (`service.ts:404-420`) | Silent overwrites. The fix is a `where: { id, updatedAt: <loaded value> }` precondition, or a revision-number check, before adding real-time editing |
| Richer content | `ContentRenderer` is a 57-line line-based subset | Any switch to a real Markdown or HTML renderer needs a sanitiser. Today's XSS safety comes from rendering only text nodes |
| Notifications and jobs | Activity events are written inside the transactions (`service.ts:453`, `515`, `586`, `628`) | They could act as an outbox, except that `ActivityEvent` has no "processed" column and `metadata` (`schema.prisma:174`) is never filled |
