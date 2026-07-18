# Auth And Permissions Notes

Implemented auth strategy:
- local demo actor switching via cookie-backed session selection
- workspace roles: `ADMIN`, `MEMBER`
- space roles: `SPACE_ADMIN`, `CONTRIBUTOR`, `VIEWER`

Permission rules currently enforced:
- only members or workspace admins can access a space
- viewers can only read published pages
- contributors can create and edit drafts
- space admins and workspace admins can publish
- admin visibility page is restricted to workspace admins

Why this was chosen:
- it keeps the app runnable without external identity infrastructure
- it still teaches the critical lesson that authorization belongs on the server
- it makes it easy to switch actors and inspect boundary behavior during review

Likely future change:
- replace demo actor switching with SSO or Auth.js backed identity
- keep the policy layer intact while swapping the session source
