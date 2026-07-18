# Prompt Patterns Used

## Stage: Initial architecture framing

Bad prompt example:
- "Build a wiki app."

Better prompt example:
- "Design the initial architecture for a realistic team wiki / knowledge base, explain tradeoffs between 3 options, and recommend one that balances learning value with maintainability."

Strong prompt example:
- "The repo is greenfield. I want a production-style internal team wiki / knowledge base with strong docs and teach-me-as-you-build behavior. Compare 3-4 realistic architecture options, explain how each affects auth, data flow, testing, and future change cost, recommend one, and document the options before any implementation."

## Stage: Implementing vertical slices

Bad prompt example:
- "Build the rest of the app."

Better prompt example:
- "Implement the dashboard, space view, page detail, and draft editing flow using the existing service-layer architecture."

Strong prompt example:
- "Using the current modular-monolith structure, implement end-to-end knowledge base slices for dashboard, spaces, page detail, draft save, review request, publish, and comments. Keep route files thin, put validation in schemas, keep permissions in policy functions, and add tests for the highest-risk pure logic."
