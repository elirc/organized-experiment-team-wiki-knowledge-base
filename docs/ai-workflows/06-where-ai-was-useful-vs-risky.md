# Where AI Was Useful Vs Risky

Useful so far:
- structuring the decision process
- turning product goals into explicit architecture questions
- generating documentation scaffolding consistently
- generating cohesive route, component, and service layers quickly once architecture was fixed
- helping classify toolchain failures as configuration issues versus product bugs

Risky so far:
- assuming a default stack without user input
- pretending architecture certainty exists before tradeoffs are discussed
- generating shallow docs that sound good but do not guide implementation
- overtrusting the newest framework version on a platform where build behavior changed
- accepting Prisma tooling failures without documenting the fallback

## Risky patterns visible in the shipped code (added in review)

Which lines were AI-generated cannot be determined from the repository. The lists above are the author's account. What can be shown is that the code contains the kinds of mistakes that fluent generation tends to produce: code that reads correctly but breaks a rule that lives in another file or in the framework.

| Pattern | Instance | Why it reads as correct |
| --- | --- | --- |
| A framework call that relies on throwing, wrapped in a `try` | `actions.ts:66-81` | The `try/catch` looks like good error handling |
| Two inputs that should agree, never compared | `service.ts:372` and `385` | Each lookup is individually correct |
| A boolean with mixed precedence | `policies.ts:33-35` | It matches a plausible English sentence ("admins, or space admins on non-archived pages") |
| Enum values with no writer | `ARCHIVED`, `CHANGES_REQUESTED` (`schema.prisma:25`, `31`) | The model looks complete |
| UI dead code | `/review` `ForbiddenError` branch (`src/app/review/page.tsx:18-26`) | It copies the pattern used in the admin route |

The "useful" claims hold up in one respect that can be checked: the separation of routes, services, policies and queries is consistent across all 8 routes (`docs/architecture/05-frontend-structure-notes.md`), which made the review above quick.
