# Testing Strategy Notes

Implemented testing strategy:
- `eslint` for static correctness and framework-specific mistakes
- `next build` for type-checking plus production compilation
- `vitest` for pure logic tests

Current test focus:
- permission matrix in `src/modules/knowledge-base/policies.test.ts`
- utility behavior in `src/lib/utils.test.ts`

What is still missing:
- integration coverage around service/database workflows
- route or component interaction tests for forms
- end-to-end verification of actor switching and publish flow

Senior-engineer note:
- policy tests are the right first layer, but they are not enough by themselves because orchestration regressions can still slip through transactions and actions
