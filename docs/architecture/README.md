# Architecture Docs

This folder tracks the evolving technical design for the team wiki / knowledge base project.

Current status:
- Product direction: team-owned internal knowledge base with strong permissions, structured content, and realistic review workflows
- Repository status: active implementation
- App status: working local application with dashboard, spaces, page editing, review/publish workflow, search, comments, and admin visibility
- First major decision: accepted

Document map:
- `00-project-goals.md`: scope, non-goals, and quality bar
- `01-major-decisions-log.md`: accepted and pending architecture decisions
- `02-options-considered.md`: important options, including rejected paths
- `03-domain-model-notes.md`: domain concepts and modeling notes
- `04-data-flow-notes.md`: request, mutation, and read-flow notes
- `05-frontend-structure-notes.md`: UI structure and client/server boundaries
- `06-backend-services-notes.md`: service-layer and backend boundary notes
- `07-auth-and-permissions-notes.md`: authentication and authorization strategy
- `08-testing-strategy-notes.md`: test pyramid and verification strategy
- `09-future-extension-risks.md`: likely scaling and change pressures

Working rule:
- Major decisions are discussed with options first, then documented here before implementation continues.
- When the user prioritizes forward progress, recommended defaults are documented explicitly before implementation continues.
