# Domain Model Notes

Implemented domain model:
- `User`: seeded local actors with a workspace role and display metadata
- `Space`: major documentation boundary such as Engineering or Operations
- `SpaceMember`: per-space permission role for each user
- `Page`: current working copy of a document
- `PageRevision`: immutable history entries for major edits and publish transitions
- `ReviewRequest`: explicit review gate between draft and publish
- `Comment`: discussion attached to a page
- `Tag` and `PageTag`: lightweight categorization within a space
- `ActivityEvent`: audit-friendly timeline of important changes

Why this shape was chosen:
- It is rich enough to demonstrate workflow, permissions, and historical context
- It avoids overbuilding enterprise taxonomy, custom fields, or per-page ACL overrides too early
- It keeps the first release centered on real knowledge-management behavior

What a junior should notice:
- the page table stores the current working draft
- revision history is not inferred from timestamps; it is modeled explicitly
- review requests are separate records rather than hidden booleans on the page

What would likely change later:
- richer structured blocks instead of one content string
- page hierarchy, collections, or cross-links
- notifications and background jobs around review and stale-content reminders
