# When To Use One Agent Vs Subagents

## Mode A: Single Agent
Use when:
- the problem is local
- the files are few
- the architecture is already decided
- verification is straightforward

## Mode B: Single Agent + Reusable Skill
Use when:
- the task repeats
- consistency matters more than originality
- a checklist or template reduces mistakes

## Mode C: Subagents
Use when:
- the work splits cleanly into independent roles
- parallelism saves real time
- review and implementation can happen separately

## Mode D: Agent + Tools / External Context
Use when:
- official docs matter
- code execution or tests are needed
- repository search materially reduces ambiguity

Current recommendation for the repo bootstrap stage:
- Mode A: Single Agent
- Why: the repo is empty, the task is concept formation plus docs, and delegation would add coordination overhead without meaningful payoff

## What the code says about splitting work (added in review; no history)

Whether subagents were used cannot be checked. What can be checked is how cleanly the code would split if you delegated parts of it today:

- **Splits cleanly:** `policies.ts` (61 lines, no imports beyond Prisma enums) and `src/lib/utils.ts` (47 lines). One agent can own and test these without context from elsewhere.
- **Does not split cleanly:** `service.ts` (638 lines) depends on `queries.ts` (320), `policies.ts`, `schemas.ts` and `prisma`. Every route in `src/app` depends on it. Two agents editing it in parallel would collide, in the way that A1 (`service.ts:372` vs `385`) shows: a write path has to agree with the read path on where the space comes from.
- **Review as a separate role** would have been worth it here. The defects found in review (A1, D1 and D2 in `docs/architecture/README.md`) are cross-file inconsistencies that a reviewer reading the diff as a whole is better placed to see than the author of one slice.
