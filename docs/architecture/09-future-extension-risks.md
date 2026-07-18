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
