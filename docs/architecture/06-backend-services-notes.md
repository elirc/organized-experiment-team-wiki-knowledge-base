# Backend Services Notes

Implemented backend concerns:
- page lifecycle and versioning in `src/modules/knowledge-base/service.ts`
- permission checks in `src/modules/knowledge-base/policies.ts`
- read/query helpers in `src/modules/knowledge-base/queries.ts`
- session selection in `src/modules/auth/session.ts`
- audit trail persistence through `ActivityEvent`

Design principle in code:
- route handlers and server actions call service functions
- services orchestrate transactions and workflow state changes
- policy functions are pure and separately testable
- query helpers centralize expensive include graphs and read access patterns
