import Link from "next/link";
import { notFound } from "next/navigation";

import { AccessDenied } from "@/components/app/access-denied";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { AppNotFoundError, ForbiddenError } from "@/lib/errors";
import { formatRelativeDate } from "@/lib/utils";
import { getCurrentActor } from "@/modules/auth/session";
import { getSpaceOverview } from "@/modules/knowledge-base/service";

type SpacePageProps = {
  params: Promise<{ spaceSlug: string }>;
  searchParams: Promise<{ q?: string }>;
};

export default async function SpacePage({ params, searchParams }: SpacePageProps) {
  const { spaceSlug } = await params;
  const { q } = await searchParams;
  const actor = await getCurrentActor();
  const result = await getSpaceOverview(actor.id, spaceSlug, q)
    .then((overview) => ({ overview }))
    .catch((error) => ({ error }));

  if ("error" in result) {
    if (result.error instanceof AppNotFoundError) {
      notFound();
    }

    if (result.error instanceof ForbiddenError) {
      return <AccessDenied />;
    }

    throw result.error;
  }

  const { overview } = result;

  return (
    <div className="page-stack">
      <Card className="stack-md">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Space</span>
            <h1>{overview.space.name}</h1>
          </div>
          <Link href={`/spaces/${overview.space.slug}/new`} className="button">
            New page
          </Link>
        </div>
        <p className="lead">{overview.space.description}</p>
        <div className="stats-grid">
          <div className="stat-box">
            <strong>{overview.metrics.totalPages}</strong>
            <span>Total pages</span>
          </div>
          <div className="stat-box">
            <strong>{overview.metrics.publishedPages}</strong>
            <span>Published</span>
          </div>
          <div className="stat-box">
            <strong>{overview.metrics.drafts}</strong>
            <span>Drafts</span>
          </div>
          <div className="stat-box">
            <strong>{overview.metrics.inReview}</strong>
            <span>In review</span>
          </div>
        </div>
      </Card>

      <Card className="stack-md">
        <form className="search-strip">
          <input type="search" name="q" placeholder="Search this space" defaultValue={q ?? ""} />
          <button type="submit" className="button button-secondary">
            Filter
          </button>
        </form>

        {overview.pages.length === 0 ? (
          <EmptyState
            title="No pages match this view"
            description="Try a different search term or create the first page for this space."
            action={
              <Link href={`/spaces/${overview.space.slug}/new`} className="button">
                Create page
              </Link>
            }
          />
        ) : (
          <div className="stack-md">
            {overview.pages.map((page) => (
              <Link
                key={page.id}
                href={`/spaces/${overview.space.slug}/pages/${page.slug}`}
                className="list-card"
              >
                <div className="list-card-header">
                  <strong>{page.title}</strong>
                  <Badge tone={page.status === "PUBLISHED" ? "success" : "warning"}>
                    {page.status.replace("_", " ")}
                  </Badge>
                </div>
                <p>{page.summary}</p>
                <div className="tag-row">
                  {page.tags.map((tagEntry) => (
                    <span
                      key={tagEntry.tagId}
                      className="tag"
                      style={{ backgroundColor: tagEntry.tag.color }}
                    >
                      {tagEntry.tag.name}
                    </span>
                  ))}
                </div>
                <div className="meta-row">
                  <span>Updated by {page.updatedBy.name}</span>
                  <span>{formatRelativeDate(page.updatedAt)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
