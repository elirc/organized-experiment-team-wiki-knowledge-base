import Link from "next/link";

import { AccessDenied } from "@/components/app/access-denied";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ForbiddenError } from "@/lib/errors";
import { formatRelativeDate } from "@/lib/utils";
import { getCurrentActor } from "@/modules/auth/session";
import { getReviewQueue } from "@/modules/knowledge-base/service";

export default async function ReviewPage() {
  const actor = await getCurrentActor();
  const result = await getReviewQueue(actor.id)
    .then((pages) => ({ pages }))
    .catch((error) => ({ error }));

  if ("error" in result) {
    if (result.error instanceof ForbiddenError) {
      return (
        <AccessDenied title="This actor cannot review pages." description="Publish authority stays separate from general viewing so review workflows remain explicit." />
      );
    }

    throw result.error;
  }

  const { pages } = result;

  return (
    <div className="page-stack">
      <Card className="stack-md">
        <span className="eyebrow">Review queue</span>
        <h1>Pages waiting for publish authority</h1>
        <p className="lead">
          This queue helps stronger reviewers focus on workflow state rather than hunting through
          every space manually.
        </p>
      </Card>

      <Card className="stack-md">
        {pages.length === 0 ? (
          <EmptyState
            title="Nothing is waiting for approval"
            description="Try switching to another actor to see how reviewer permissions change the queue."
          />
        ) : (
          <div className="stack-md">
            {pages.map((page) => (
              <Link key={page.id} href={`/spaces/${page.space.slug}/pages/${page.slug}`} className="list-card">
                <div className="list-card-header">
                  <strong>{page.title}</strong>
                  <Badge tone="warning">In review</Badge>
                </div>
                <p>{page.reviewRequests[0]?.note ?? page.summary}</p>
                <div className="meta-row">
                  <span>{page.space.name}</span>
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
