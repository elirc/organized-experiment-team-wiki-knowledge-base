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

## Gates to add when reproducing (added in review)

The steps above end at "lint, build, and at least one focused test pass". The shipped code passed that bar, according to the journal (not re-run here), and still contains A1, D1 and A3. When reproducing the build, add these gates per slice. Each can be checked without trusting the agent's own summary:

1. **Clean-clone setup gate:** follow `README.md` literally in a fresh folder. That would have caught the missing `DATABASE_URL` step.
2. **Fresh-browser gate:** load `/` with no cookies. That exercises `session.ts:50-56` (A3).
3. **Happy-path UI gate:** save a page and confirm that the browser lands on the page URL rather than seeing an error message (D1).
4. **Actor-matrix gate:** for each seeded user (`prisma/seed.ts:20`, `29`, `38`, `47`), open the dashboard and click every link. That catches A5 (Riley clicking a featured page she cannot read).
5. **Forged-form gate:** submit the editor form with a `spaceSlug` the actor contributes to and a `pageId` from another space (A1).
6. **Policy-table gate:** print the full role × status matrix and have a human sign off on every `true`.

Honesty cap: these gates are proposed from the findings. Nothing here claims they were part of the original build.
