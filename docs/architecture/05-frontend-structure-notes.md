# Frontend Structure Notes

Current frontend structure:
- `src/app/*`: route files and route-local data loading only
- `src/components/app/*`: product-level UI such as shell, forms, and access-denied views
- `src/components/ui/*`: reusable presentation primitives
- `src/modules/*`: domain logic, validation, policies, and server-side workflows

State placement decisions:
- URL state: search query and route identity
- server state: page, space, membership, activity, and review data
- form state: page editor validation via `useActionState`
- client state: kept intentionally minimal

Guardrails:
- routes should not perform direct business orchestration
- page forms submit to server actions, not client-side fetch wrappers
- UI components do not decide permissions; they consume permission results from services
