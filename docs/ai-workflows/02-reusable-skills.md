# Reusable Skills

Potential reusable skill candidates for this project:
- repo mapping checklist
- architecture decision record template
- feature planning checklist
- PR review checklist
- debugging checklist
- documentation update checklist

Rule of thumb:
- Create or use a reusable skill only when repetition is real and the checklist improves consistency.

## A checklist this codebase justifies (added in review; derived from code, not from build history)

None of the candidate skills above exist in the repository. There is no `.claude/`, skills folder or checklist file, so whether any were used cannot be checked. The defects found in review do repeat, though, and a "server-action write path" checklist would have caught each one:

1. Does every id from a form get re-checked against the resource it claims to belong to? Missed at `service.ts:385` (A1).
2. Is `redirect()` called outside any `try`? Missed at `actions.ts:72` (D1).
3. Does every redirect target come from the server or get restricted to a relative path? Missed at `actions.ts:29`, `90`, `109` and `129` (A6).
4. Are all writes in the workflow inside one transaction, including follow-up writes? Missed at `service.ts:468` (D3).
5. Are values computed from a read (`nextVersion`, `content`) re-read inside the transaction? Missed at `service.ts:438`, `547` and `567`.
6. Does every action surface its own validation errors? Missed at `actions.ts:93`, `112` and `132`.
7. Does a new role rule go into `policies.ts`, where it is tested? Missed at `queries.ts:235` and `service.ts:414`/`430`.

This meets the "rule of thumb" above: the same mistakes happen in several places, so a checklist pays off.
