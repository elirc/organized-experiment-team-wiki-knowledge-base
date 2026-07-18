# How To Reproduce This Build With AI

High-level process:
1. Inspect the repository before proposing structure
2. Capture product goals and learning goals explicitly
3. Create architecture, learning, and AI workflow docs early
4. Present major options before coding
5. Record chosen decisions immediately after user confirmation
6. Implement in reviewable slices
7. Keep journals updated after each stage

Reproduction notes for this repo:
- Give AI the architecture docs plus the actual `src/modules` boundaries, not the whole repo at once
- Ask for one vertical slice at a time once the architecture is stable
- Verify every workflow step with lint, build, and at least one focused test pass
- When tools fail, ask AI to separate environment/tooling problems from application logic problems
