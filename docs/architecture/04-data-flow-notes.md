# Data Flow Notes

Implemented data flows:

## Page read
- App route loads current actor from the auth/session module
- Route asks the knowledge-base service for page detail
- Service loads page data and membership data through query helpers
- Policy functions decide whether the actor can read the page
- Route renders a permission-aware page detail view

## Draft save
- Form submits to a server action
- Server action validates input with Zod
- Service checks space and page permissions
- Service saves the current page state, records a revision, updates tags, and emits an activity event
- Route cache is revalidated and the user is redirected back to the page

## Request review
- Server action validates the request note
- Service transitions the page from `DRAFT` to `IN_REVIEW`
- Review request and audit event records are created in the same workflow

## Publish
- Server action validates publish summary
- Service enforces publish authority
- Page status changes to `PUBLISHED`
- Pending review requests are resolved
- A new revision and activity event are written

## Search
- Search route captures the query string
- Service queries candidate pages from accessible spaces
- Results are filtered again through permission logic before render
