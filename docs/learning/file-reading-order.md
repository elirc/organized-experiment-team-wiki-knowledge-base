# File Reading Order

Initial reading order for a greenfield repo:
1. `docs/architecture/00-project-goals.md`
2. `docs/architecture/01-major-decisions-log.md`
3. `docs/architecture/02-options-considered.md`
4. `docs/learning/build-journal.md`
5. `docs/ai-workflows/decision-journal.md`

Recommended reading order now that implementation exists:
1. `README.md`
2. `docs/architecture/01-major-decisions-log.md`
3. `src/app/layout.tsx`
4. `src/modules/auth/session.ts`
5. `src/modules/knowledge-base/policies.ts`
6. `src/modules/knowledge-base/queries.ts`
7. `src/modules/knowledge-base/service.ts`
8. `src/app/actions.ts`
9. One route slice end-to-end, such as `src/app/spaces/[spaceSlug]/pages/[pageSlug]/page.tsx`
10. `prisma/schema.prisma`

Why this order works:
- it starts from architecture and shell
- then it moves into session and permissions
- then it traces data access and orchestration
- only after that does it study route composition
