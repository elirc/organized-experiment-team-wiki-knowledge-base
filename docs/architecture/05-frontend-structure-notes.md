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

## Route inventory (counted)

`src/app` holds 8 `page.tsx` routes, one `layout.tsx`, one `not-found.tsx` and one `actions.ts`. Every page is an async Server Component that calls `getCurrentActor()` first.

| URL | File (lines) | Service call | Error handling |
| --- | --- | --- | --- |
| `/` | `src/app/page.tsx` (188) | `getDashboard` | none; errors propagate |
| `/spaces/[spaceSlug]` | `src/app/spaces/[spaceSlug]/page.tsx` (128) | `getSpaceOverview` | not-found → `notFound()`, forbidden → `<AccessDenied />` (26-35) |
| `/spaces/[spaceSlug]/new` | `.../new/page.tsx` (51) | `getPageEditor` (no page slug) | same pattern (21-31) |
| `/spaces/[spaceSlug]/pages/[pageSlug]` | `.../pages/[pageSlug]/page.tsx` (189) | `getPageDetail` | same pattern (26-36) |
| `/spaces/[spaceSlug]/pages/[pageSlug]/edit` | `.../edit/page.tsx` (51) | `getPageEditor` | same pattern (21-31) |
| `/search` | `src/app/search/page.tsx` (72) | `getSearchResults` | none |
| `/review` | `src/app/review/page.tsx` (68) | `getReviewQueue` | forbidden branch at 18-26 is **dead code**: `getReviewQueue` (`service.ts:290-310`) filters instead of throwing, so a viewer sees an empty queue rather than "This actor cannot review pages." |
| `/admin` | `src/app/admin/page.tsx` (105) | `getAdminOverview` | forbidden → `<AccessDenied />` (15-23) |

The root layout (`src/app/layout.tsx:14-27`) runs `getCurrentActor`, `listActors` and `getNavigationData` on **every** request. It passes every user's id, name and title to the actor switcher (`src/components/app/actor-switcher.tsx:17-22`).

## Client vs server

Only one component is a Client Component: `page-editor-form.tsx` (`"use client"` at line 1). It needs `useActionState` for field errors and the pending state (`page-editor-form.tsx:24-27`). Every other form (`actor-switcher.tsx`, `comment-form.tsx`, and the review and publish forms in the page detail route at lines 95 and 117) posts directly to a server action with no client JavaScript state. Their validation errors therefore cannot be shown (see 04).

## Where the UI shows something the server will refuse

The server is the authority in every case below, but the UI and the server disagree, and that disagreement is what users experience.

| UI element | Shown to | Server outcome | Evidence |
| --- | --- | --- | --- |
| "New page" button on a space | everyone, viewers included | `AccessDenied` from `/new` | `spaces/[spaceSlug]/page.tsx:48`, `86` have no permission check |
| "New page" in the shell | everyone, always pointing at Engineering | depends on the Engineering role only | `src/components/app/app-shell.tsx:105` hard-codes `/spaces/engineering/new` |
| Featured pages on the dashboard | viewers see `IN_REVIEW` or `DRAFT` titles and summaries | `AccessDenied` on click | `queries.ts:202-226` has no status filter. The seeded featured page is `IN_REVIEW` (`seed.ts:201-202`) |
| Recent activity | viewers see "requested review for <draft title>" | not applicable | `queries.ts:176-182` filters by space only |
| "Edit draft" button label | shown for `PUBLISHED` pages too | saving unpublishes the page | `pages/[pageSlug]/page.tsx:50-53`, `service.ts:417` |

## How page content is rendered (Reproduced)

`ContentRenderer` (`src/components/ui/content-renderer.tsx`, 57 lines) is not a Markdown parser. It was copied with JSX replaced by plain objects and run on `"# Title\n## Section\n### Sub\n- same\n- same\n**bold** <script>alert(1)</script>\n1. one\n* star"`. Real output:

```
{"tag":"p","text":"# Title"}
{"tag":"h3","text":"Section"}
{"tag":"h4","text":"Sub"}
{"tag":"ul","key":"list-3","items":[{"tag":"li","key":"same","text":"same"},{"tag":"li","key":"same","text":"same"}]}
{"tag":"p","text":"**bold** <script>alert(1)</script>"}
{"tag":"p","text":"1. one"}
{"tag":"p","text":"* star"}
```

- Supported: `## ` → `<h3>`, `### ` → `<h4>`, `- ` → list item, and a blank line that ends a list. A single `# ` heading, bold text, links, code, numbered lists and `*` bullets come out as literal text.
- **XSS:** the `<script>` text reaches React as a string child (`content-renderer.tsx:2`, `35`, `41`, `18`), so React escapes it. A search finds no `dangerouslySetInnerHTML` anywhere in `src/`. This holds only as long as nobody swaps in an HTML-producing Markdown library without a sanitiser.
- **Bug:** list items use `key={item}` (`content-renderer.tsx:18`), so two identical bullets share a React key (shown above: both `"same"`). React warns about this and can reconcile the list wrongly.
- Tag chips and space accents use database colours in inline `style` (`spaces/[spaceSlug]/page.tsx:111`, `app/page.tsx:146`). Those colours come only from the seed or from `pickTagColor`'s fixed palette (`utils.ts:42`), never from user input.
