# Major Decisions Log

| ID | Stage | Status | Recommendation | Notes |
| --- | --- | --- | --- | --- |
| ADR-001 | Overall architecture and stack direction | Accepted | Next.js + TypeScript modular monolith | Accepted by default after user requested full build to proceed; decision establishes repo shape, rendering model, API boundaries, and data access path |
| ADR-002 | Domain model direction | Accepted | Space/Page/Revision/ReviewRequest/Comment/ActivityEvent core model | Prioritized realistic documentation workflow without introducing too many enterprise subdomains at once |
| ADR-003 | Auth and permissions strategy | Accepted | Local demo actor switching + server-enforced workspace and space roles | Keeps the app runnable locally while still teaching authorization boundaries |
| ADR-004 | Persistence and data access strategy | Accepted | Prisma with SQLite dev database and PostgreSQL-oriented service boundaries | Fast local setup with clear future migration path |
| ADR-005 | Testing strategy | Accepted | Lint + build + focused Vitest coverage on policy and utility logic | Emphasizes highest-risk business rules first |
