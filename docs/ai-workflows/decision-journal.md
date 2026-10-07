# AI Workflow Decision Journal

## Stage: Overall architecture decision setup
- Recommended AI mode: Mode A, Single Agent
- Why that mode fits: the repo is greenfield, context is still small, and the task is mostly decision framing plus documentation
- Prompts used: architecture framing with explicit tradeoffs, documentation requirements, and user-choice gate
- Context included: product type, learning goals, repo state, docs requirements, decision presentation format
- Context excluded: implementation details that do not exist yet, speculative file trees, premature library choices
- Verification steps:
  - inspect the repo
  - confirm the repo is empty
  - verify that the option set is recorded in docs before coding
- Mistakes AI was likely to make here:
  - default to a favorite stack
  - skip documenting rejected options
  - overcomplicate a greenfield decision with unnecessary delegation
- How a human should supervise this step:
  - check that the options are genuinely different
  - check that the recommendation is justified
  - make the final choice deliberately before scaffolding

## Stage: Architecture choice accepted for execution
- Recommended AI mode: Mode A, Single Agent
- Why that mode fits: the user prioritized forward progress over pausing for another decision round, so the right move is to adopt the documented recommendation and proceed
- Prompts used: proceed with the recommended architecture, document the assumption, then implement the project end to end
- Context included: accepted architecture recommendation, repo-empty status, full-build requirement, documentation update requirement
- Context excluded: alternative stack exploration beyond the already documented options
- Verification steps:
  - update the ADR log from pending to accepted
  - update the build journal to note the assumption
  - keep subsequent implementation consistent with the stated architecture guardrails
- Mistakes AI was likely to make here:
  - treat implicit acceptance as explicit user confirmation
  - stop after docs again instead of delivering code
  - let framework conventions erase service boundaries
- How a human should supervise this step:
  - confirm the chosen default matches the product goals
  - watch whether implementation follows the documented architecture rather than drifting into convenience-driven code placement

## Stage: Product implementation and hardening
- Recommended AI mode: Mode D, Agent + Tools
- Why that mode fits: once code exists, the right workflow is one agent with constant use of lint, build, schema validation, and test tools rather than speculative planning
- Prompts used: implement vertical slices while preserving route/service/policy boundaries and verify them with tooling
- Context included: accepted architecture, Prisma schema, service-layer rules, route goals, docs update requirements
- Context excluded: unrelated speculative features such as notifications or external auth providers
- Verification steps:
  - Prisma schema validation and generation
  - local database bootstrap and seeding
  - `npm run lint`
  - `npm run build`
  - `npm run test`
- Mistakes AI was likely to make here:
  - hide logic in route files
  - skip tests because the UI renders
  - treat framework build bugs as app bugs
  - stop after code without updating docs
- How a human should supervise this step:
  - check that validation, permissions, and orchestration live in the intended modules
  - review any toolchain workaround carefully
  - verify the docs describe the code that actually shipped

## Review check of this journal's verification claims (October 2026)

| Stage | Claim | Can it be checked? | Result |
| --- | --- | --- | --- |
| Architecture setup | "confirm the repo is empty" | No | Single import commit |
| Architecture accepted | "update the ADR log from pending to accepted" | Yes | All five ADRs are `Accepted` in `docs/architecture/01-major-decisions-log.md` |
| Implementation | "Prisma schema validation and generation" | Partly | `schema.prisma` and `init.sql` agree: 10 models and 10 tables, the same 6 unique constraints. Generation was not re-run |
| Implementation | `npm run lint`, `build`, `test` | No (not re-run; no `node_modules`) | Test files exist: 8 tests (`docs/architecture/08-testing-strategy-notes.md`) |
| Implementation | Human supervision step: "check that validation, permissions, and orchestration live in the intended modules" | Yes | Mostly. Exceptions: `queries.ts:235`, `service.ts:414`/`430` |
| Implementation | "verify the docs describe the code that actually shipped" | Yes | Not fully. The review gate, `PageRevision` wording, setup steps and three permission bullets were corrected in this pass |
| Implementation | "Mistakes AI was likely to make: hide logic in route files" | Yes | Avoided. Routes are thin |
| Implementation | "Mistakes AI was likely to make: skip tests because the UI renders" | Yes | Partly happened: no test touches `service.ts` |

Not added: any new stage entry. A stage describes what was done and why, and that cannot be reconstructed from the code.
