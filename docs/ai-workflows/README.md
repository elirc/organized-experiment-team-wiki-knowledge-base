# AI Workflow Docs

This folder explains how AI was used during the build and how a human can reproduce the workflow responsibly.

Goals:
- show when one agent is enough
- show when reusable patterns help
- show when tools and docs lookup are necessary
- show how to supervise AI outputs instead of blindly accepting them

## Honesty cap for this folder

The files here describe how AI was used to build the app. None of that process left a trace in the repository: there is one import commit (`b21ffa8`), no prompt logs and no CI. A documentation review in October 2026 therefore did **not** add any process history. Each file was extended only with material that can be checked against the code: checklists, prompts and lessons tied to specific `file:line` evidence. Each addition says so. If a statement in these files cannot be traced to code or to the original text, treat it as the original author's account, not as something verified.

| File | Before (words) | What was added |
| --- | --- | --- |
| `01-when-to-use-one-agent-vs-subagents.md` | 150 | How the code's coupling would constrain a split. No history |
| `02-reusable-skills.md` | 54 | One checklist derived from defects found in the code |
| `03-context-engineering-notes.md` | 71 | Minimum context sets per change type, with file sizes |
| `04-prompt-patterns-used.md` | 179 | Review prompts that point at real lines. Marked as suggestions, not as prompts that were used |
| `05-review-and-verification-checklists.md` | 51 | An implementation-stage checklist, each item tied to a finding |
| `06-where-ai-was-useful-vs-risky.md` | 106 | The risky patterns that are visible in the shipped code |
| `07-how-to-reproduce-this-build-with-ai.md` | 125 | Verification gates the original steps skipped |
| `decision-journal.md` | 532 | Checks of its verification claims |
