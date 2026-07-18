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
