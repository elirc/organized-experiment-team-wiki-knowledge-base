# Build Journal

## Stage 0: Repository Assessment
- Decision made: treat the repo as a greenfield team wiki / knowledge base build
- Options considered: assume existing app versus confirm the repo is empty
- Why the final option was chosen: direct inspection showed an empty repository, so we can choose structure intentionally
- Files/modules created or changed: none
- What to study later: why architecture choices are easier when made before framework files exist
- Questions to ask yourself when reviewing:
  - Did we verify the actual repo state before planning?
  - Did we avoid locking into a stack by habit?
- How AI was used in this stage: repository inspection and initial planning
- Workflow mode used: Single Agent
- What worked well: small, low-noise context gathering
- What was risky or required manual verification: confirming the repo is truly empty

## Stage 1: Overall Architecture Decision Setup
- Decision made: Option A, Next.js modular monolith with TypeScript
- Options considered: Next.js monolith, React + Node split, NestJS modular backend + React frontend, managed-backend-first architecture
- Why the final option was chosen: it offers the best balance of realism, maintainability, and learning value for a greenfield knowledge base without paying the complexity cost of split applications too early
- Files/modules created or changed: docs structure and initial architecture / learning / AI workflow notes
- What to study later: how early architecture decisions shape nearly every later file interaction
- Questions to ask yourself when reviewing:
  - Which option gives the best learning value without unnecessary complexity?
  - Which option keeps business logic explicit?
  - What future changes would be hardest under each option?
- How AI was used in this stage: option framing, tradeoff analysis, documentation bootstrap
- Workflow mode used: Single Agent
- What worked well: documenting before coding
- What was risky or required manual verification: the user did not explicitly pick an option, so the recommended path was accepted by default to keep execution moving

## Stage 2: Application Foundation
- Decision made: use Next.js App Router with a modular service layer and Prisma-backed persistence
- Options considered: generator-heavy scaffold, manual scaffold, split frontend/backend apps
- Why the final option was chosen: manual scaffold kept the architecture explicit and easier to study while still moving quickly
- Files/modules created or changed: `package.json`, `tsconfig.json`, `next.config.ts`, `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/*`, `src/modules/*`
- What to study later: how service-layer-first scaffolding prevents route files from turning into god files
- Questions to ask yourself when reviewing:
  - Where would a weaker codebase have put this logic instead?
  - Which boundaries are structural versus just naming?
- How AI was used in this stage: dependency selection, schema drafting, folder planning, and initial code generation
- Workflow mode used: Single Agent + Tools
- What worked well: tight feedback loop between schema, service shape, and UI needs
- What was risky or required manual verification: Prisma migrate tooling failed on this machine and required a fallback setup path

## Stage 3: Product Flows
- Decision made: implement dashboard, spaces, page editing, review/publish, search, comments, and admin visibility as the first realistic slice set
- Options considered: build one CRUD page first versus build a broader but shallow product shell versus build several coherent vertical slices
- Why the final option was chosen: vertical slices teach file interaction and workflow boundaries better than isolated CRUD scaffolds
- Files/modules created or changed: `src/app/*`, `src/components/app/*`, `src/components/ui/*`, `src/modules/knowledge-base/service.ts`
- What to study later: how route files assemble data while services own transitions
- Questions to ask yourself when reviewing:
  - Which behaviors are driven by permission results?
  - Where are revisions and activity events written?
  - Which changes would require transaction boundaries?
- How AI was used in this stage: generating routes and forms, then tightening boundaries and verification
- Workflow mode used: Single Agent
- What worked well: building one cohesive system instead of disconnected screens
- What was risky or required manual verification: access control and workflow status transitions

## Stage 4: Verification And Hardening
- Decision made: validate with lint, build, and targeted tests before expanding scope further
- Options considered: continue feature work immediately versus stabilize the current slice first
- Why the final option was chosen: realistic teams need a working baseline before layering more complexity
- Files/modules created or changed: `src/modules/knowledge-base/policies.test.ts`, `src/lib/utils.test.ts`, `README.md`, docs updates
- What to study later: the difference between framework build issues and application logic bugs
- Questions to ask yourself when reviewing:
  - Which issues came from our code and which came from toolchain behavior?
  - Did we patch around instability transparently?
  - Are the tests protecting the most failure-prone rules?
- How AI was used in this stage: interpreting lint/build failures, adjusting framework versions, and adding focused tests
- Workflow mode used: Single Agent + Tools
- What worked well: fast failure-driven iteration
- What was risky or required manual verification: downgrade from Next 16 to 15, and Prisma setup fallback via `prisma/init.sql`
