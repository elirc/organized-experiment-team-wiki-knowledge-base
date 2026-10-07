# Auth And Permissions Notes

Implemented auth strategy:
- local demo actor switching via cookie-backed session selection
- workspace roles: `ADMIN`, `MEMBER`
- space roles: `SPACE_ADMIN`, `CONTRIBUTOR`, `VIEWER`

Permission rules currently enforced:
- only members or workspace admins can read a space (reads only - `savePage` checks the wrong space for writes, see finding A1)
- viewers can only read published pages
- contributors can create pages and edit any non-archived page in the space, including `IN_REVIEW` and `PUBLISHED` pages written by others (`authorId` is never read by a policy)
- space admins and workspace admins can publish, from any status; workspace admins can even publish `ARCHIVED` pages
- admin visibility page is restricted to workspace admins

Why this was chosen:
- it keeps the app runnable without external identity infrastructure
- it still teaches the critical lesson that authorization belongs on the server
- it makes it easy to switch actors and inspect boundary behavior during review

Likely future change:
- replace demo actor switching with SSO or Auth.js backed identity
- keep the policy layer intact while swapping the session source

## Permission matrix (Reproduced)

The eight functions in `src/modules/knowledge-base/policies.ts` (61 lines) were copied verbatim into a scratch file, with Prisma enums replaced by the same strings, and run with `node --test` (Node 22.16.0). The values below are real outputs, or follow directly from the copied code where marked "derived".

| Actor role | read DRAFT | read IN_REVIEW | read PUBLISHED | edit (any non-archived) | request review | publish |
| --- | --- | --- | --- | --- | --- | --- |
| No membership, workspace MEMBER | false | false | false (output) | false | false | false |
| VIEWER | false (output) | false (output) | true (output) | false | false | false |
| CONTRIBUTOR | true | true | true | true, including other people's pages (output for DRAFT, IN_REVIEW, PUBLISHED) | from DRAFT only | false |
| SPACE_ADMIN | true | true | true | true | from DRAFT only | **true from DRAFT** (output), IN_REVIEW and PUBLISHED (output); false from ARCHIVED (output) |
| Workspace ADMIN, no membership | true | true | true | true | from DRAFT only | **true even from ARCHIVED** (output) |

Real `node --test` lines for the bold cells:

```
canPublishPage(admin, ARCHIVED) = true
canPublishPage(SPACE_ADMIN, ARCHIVED) = false
canPublishPage(SPACE_ADMIN, DRAFT) = true
canEditPage(contributor, not author, PUBLISHED) = true
```

`AccessContext.authorId` (`policies.ts:5`) is declared and filled in by every caller, but no policy reads it. Authorship plays no part in authorization.

## Findings

### A1. Cross-space write in `savePage` (High; Traced, policy layer Reproduced)

- `savePage` loads the space from the form's `spaceSlug` (`service.ts:372`) and builds the role context from **that** space's members (`service.ts:378`).
- It then loads the page by the form's `pageId` (`service.ts:384-386`) and runs `canEditPage` with the **other** space's role (`service.ts:389-397`).
- Nothing compares `page.spaceId` with `space.id`. Both values are hidden inputs (`page-editor-form.tsx:31-32`), so the client controls them.
- Seed scenario: Riley is CONTRIBUTOR in People (`seed.ts:94`) and VIEWER in Engineering (`seed.ts:88`). For any published Engineering page, Riley can read its id from the comment form (`comment-form.tsx:6`). A crafted POST with `spaceSlug=people` and that `pageId` passes both checks. Reproduced with the copied policies:

```
correct check (Engineering membership) canEditPage = false
what savePage evaluates when spaceSlug=people canCreatePage && canEditPage = true
```

- Leftovers (Traced): the Engineering page's title, summary and content are replaced. Its status drops to `DRAFT` (`service.ts:417`), which unpublishes it. Its slug is chosen for uniqueness in **People** (`service.ts:400`) but written to an Engineering row, which can collide with `Page @@unique([spaceId, slug])` and roll back. The activity event is filed under People (`service.ts:456`). Tags are created in People and linked to the Engineering page (`service.ts:468`). The redirect goes to `/spaces/people/pages/<slug>`, a 404.
- Fix: after loading the page, `if (page && page.spaceId !== space.id) throw new ForbiddenError()`. Better still, derive the space from the page and ignore `spaceSlug` on update.

### A2. No authentication: identity is chosen by the client (by design, but state it plainly)

- `switchActorAction` (`actions.ts:27-34`) → `setCurrentActor` (`session.ts:61-76`) accepts **any** existing user id and stores it in the `kb-actor-id` cookie (`session.ts:6`). The switcher lists every user (`layout.tsx:16`, `actor-switcher.tsx:17-22`).
- The cookie is `httpOnly` and `sameSite: "lax"` (`session.ts:52-54`, `72-74`), but it is not signed. Anyone who sets it to an admin's id becomes that admin.
- So "authorization belongs on the server" is true of the **role checks**. It gives no protection while identity is self-asserted. This app must not be exposed beyond localhost as it stands.

### A3. `getCurrentActor` writes a cookie during render (Traced, framework behaviour, not run)

`session.ts:50-56` calls `cookieStore.set(...)` when no cookie exists. `getCurrentActor` is called from the root layout (`layout.tsx:15`) and from every page. Next.js 15 documents cookie mutation as allowed only in Server Actions and Route Handlers, so expect the first cookie-less request to throw rather than set the cookie. Confirm by running the app in a fresh browser profile. A stale cookie whose user was deleted silently falls back to the first user (`session.ts:33-44`) and is never rewritten, because `actorId` is truthy.

### A4. Publish ignores the workflow and, for admins, archiving (Medium; Reproduced)

`canPublishPage` (`policies.ts:31-37`) evaluates `ADMIN || (SPACE_ADMIN && !ARCHIVED)`. There is no requirement for `IN_REVIEW`. The `ARCHIVED` guard binds only to the space-admin branch. No archive feature exists today (03), so the admin case is latent.

### A5. Information shown to viewers that they cannot open (Low; Traced)

The dashboard's featured list (`queries.ts:202-226`) and activity feed (`queries.ts:176-182`) filter by space membership only, not by `canReadPage`. Seeded Riley sees the title and summary of the `IN_REVIEW` page "Service Boundary Guidelines" (`seed.ts:183-185`, `201-202`) and the event "Priya requested review for Service Boundary Guidelines." (`seed.ts:282`). Navigation and dashboard draft counts (`service.ts:116`, `136-140`) also include pages the viewer cannot read.

### A6. Unvalidated `returnPath` and `redirectTo` (Low; Traced)

`returnPath` and `redirectTo` are hidden fields passed straight to `redirect()` and `revalidatePath()` (`actions.ts:29`, `33`, `90`, `93`, `98`, `100`, `109`, `112`, `117`, `120`, `129`, `132`, `137`, `138`). A forged form submission could redirect to another origin. Restrict them to paths that start with `/` and not `//`.

### A7. What is solid

- Every read route re-checks permissions on the server, and the UI only displays flags that the service computed (`service.ts:212-217`).
- Page content cannot inject script (05). Comments render as `{comment.body}` (`pages/[pageSlug]/page.tsx:171`).
- Workspace-admin checks are consistent: `canAccessAdmin` (`policies.ts:59-61`).

## Goal / Check ladder

1. **Goal:** say which policy blocks a viewer from commenting on a draft. **Check:** `canCommentOnPage` → `canReadPage` → the `PUBLISHED` test at `policies.ts:52`.
2. **Goal:** explain why `canPublishPage(admin, ARCHIVED)` is true. **Check:** you point at the `||` binding at `policies.ts:33-35`.
3. **Goal:** write the one-line fix for A1 and say where it goes. **Check:** after `service.ts:386`, before the slug is computed at 400.
4. **Goal:** list every hidden form field that the server trusts. **Check:** `pageId`, `spaceSlug`, `returnPath`, `redirectTo`. Only `pageId` is cross-checked, and only for existence.
