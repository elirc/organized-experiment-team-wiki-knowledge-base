# Project Goals

## Product Summary
Build a realistic team wiki / knowledge base that feels like a team-owned internal product rather than a demo app.

## Primary goals
- Support authoring, reviewing, organizing, and discovering internal knowledge
- Model realistic concerns such as permissions, drafts, publishing, and auditability
- Keep business logic reviewable and separated from UI concerns
- Create a codebase that is genuinely useful for studying architecture and AI-assisted engineering workflows

## Current implemented scope
- dashboard with workspace health and recent activity
- space-level browsing and filtering
- page detail views with revision history and comments
- page creation and editing flow
- draft to in-review to published workflow
- permission-aware search
- admin visibility into users, space membership, and audit events
- demo actor switching for local exploration of permissions

## Non-goals for the first build
- Building every enterprise feature at once
- Premature microservices
- Fancy abstractions without a clear maintenance benefit
- UI polish that hides weak structure

## Quality bar
- Clear separation of concerns
- Strong naming and module boundaries
- PR-sized feature slices
- Testable service and validation layers
- Explicit documentation of major decisions and rejected options

## Constraints known so far
- Greenfield repository at start
- Product type: team wiki / knowledge base
- Preferred stack was not specified, so stack selection became part of the first architecture decision
- Local setup needed to run without third-party auth or managed infrastructure
