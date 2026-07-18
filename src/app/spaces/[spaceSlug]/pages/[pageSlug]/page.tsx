import Link from "next/link";
import { notFound } from "next/navigation";

import { publishPageAction, requestReviewAction } from "@/app/actions";
import { AccessDenied } from "@/components/app/access-denied";
import { CommentForm } from "@/components/app/comment-form";
import { ContentRenderer } from "@/components/ui/content-renderer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AppNotFoundError, ForbiddenError } from "@/lib/errors";
import { formatAbsoluteDate, formatRelativeDate } from "@/lib/utils";
import { getCurrentActor } from "@/modules/auth/session";
import { getPageDetail } from "@/modules/knowledge-base/service";

type PageDetailProps = {
  params: Promise<{ spaceSlug: string; pageSlug: string }>;
};

export default async function PageDetail({ params }: PageDetailProps) {
  const { spaceSlug, pageSlug } = await params;
  const actor = await getCurrentActor();
  const result = await getPageDetail(actor.id, spaceSlug, pageSlug)
    .then((detail) => ({ detail }))
    .catch((error) => ({ error }));

  if ("error" in result) {
    if (result.error instanceof AppNotFoundError) {
      notFound();
    }

    if (result.error instanceof ForbiddenError) {
      return <AccessDenied title="You cannot view this page." />;
    }

    throw result.error;
  }

  const { detail } = result;
  const pagePath = `/spaces/${spaceSlug}/pages/${pageSlug}`;

  return (
    <div className="page-stack">
      <Card className="stack-md">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{detail.page.space.name}</span>
            <h1>{detail.page.title}</h1>
          </div>
          <div className="actions-row">
            {detail.permissions.canEdit ? (
              <Link href={`${pagePath}/edit`} className="button button-secondary">
                Edit draft
              </Link>
            ) : null}
          </div>
        </div>

        <div className="tag-row">
          <Badge tone={detail.page.status === "PUBLISHED" ? "success" : "warning"}>
            {detail.page.status.replace("_", " ")}
          </Badge>
          {detail.page.isFeatured ? <Badge tone="info">Featured</Badge> : null}
          {detail.page.tags.map((tagEntry) => (
            <span
              key={tagEntry.tagId}
              className="tag"
              style={{ backgroundColor: tagEntry.tag.color }}
            >
              {tagEntry.tag.name}
            </span>
          ))}
        </div>

        <p className="lead">{detail.page.summary}</p>
        <div className="meta-row">
          <span>Created by {detail.page.createdBy.name}</span>
          <span>Updated by {detail.page.updatedBy.name}</span>
          <span>Updated {formatRelativeDate(detail.page.updatedAt)}</span>
          {detail.page.lastPublishedAt ? (
            <span>Published {formatAbsoluteDate(detail.page.lastPublishedAt)}</span>
          ) : null}
        </div>
      </Card>

      <div className="content-grid">
        <Card className="stack-md">
          <span className="eyebrow">Content</span>
          <ContentRenderer content={detail.page.content} />
        </Card>

        <div className="stack-lg">
          {detail.permissions.canRequestReview ? (
            <Card className="stack-md">
              <span className="eyebrow">Request review</span>
              <form action={requestReviewAction} className="stack-md">
                <input type="hidden" name="pageId" value={detail.page.id} />
                <input type="hidden" name="returnPath" value={pagePath} />
                <label className="field">
                  <span>Review note</span>
                  <textarea
                    name="note"
                    rows={4}
                    placeholder="Tell reviewers what changed and what you want them to focus on."
                    required
                  />
                </label>
                <button type="submit" className="button">
                  Move to review
                </button>
              </form>
            </Card>
          ) : null}

          {detail.permissions.canPublish ? (
            <Card className="stack-md">
              <span className="eyebrow">Publish gate</span>
              <form action={publishPageAction} className="stack-md">
                <input type="hidden" name="pageId" value={detail.page.id} />
                <input type="hidden" name="returnPath" value={pagePath} />
                <label className="field">
                  <span>Publish summary</span>
                  <input
                    name="changeSummary"
                    placeholder="Approved after review; clarified service boundaries."
                    required
                  />
                </label>
                <button type="submit" className="button">
                  Publish page
                </button>
              </form>
            </Card>
          ) : null}

          <Card className="stack-md">
            <span className="eyebrow">Revision history</span>
            <div className="timeline">
              {detail.page.revisions.map((revision) => (
                <div key={revision.id} className="timeline-item">
                  <span className="timeline-dot" />
                  <div>
                    <strong>
                      v{revision.versionNumber} · {revision.changeSummary}
                    </strong>
                    <div className="meta-row">
                      <span>{revision.createdBy.name}</span>
                      <span>{formatAbsoluteDate(revision.createdAt)}</span>
                      <span>{revision.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="content-grid">
        <Card className="stack-md">
          <span className="eyebrow">Discussion</span>
          {detail.page.comments.length === 0 ? (
            <p className="muted">No comments yet.</p>
          ) : (
            <div className="stack-md">
              {detail.page.comments.map((comment) => (
                <article key={comment.id} className="comment-card">
                  <div className="list-card-header">
                    <strong>{comment.author.name}</strong>
                    <span className="muted">{formatRelativeDate(comment.createdAt)}</span>
                  </div>
                  <p>{comment.body}</p>
                </article>
              ))}
            </div>
          )}
        </Card>

        <Card className="stack-md">
          <span className="eyebrow">Add context</span>
          {detail.permissions.canComment ? (
            <CommentForm pageId={detail.page.id} returnPath={pagePath} />
          ) : (
            <p className="muted">Commenting is unavailable for your current access level.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
