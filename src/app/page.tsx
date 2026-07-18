import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatRelativeDate } from "@/lib/utils";
import { getCurrentActor } from "@/modules/auth/session";
import { getDashboard } from "@/modules/knowledge-base/service";

export default async function DashboardPage() {
  const actor = await getCurrentActor();
  const dashboard = await getDashboard(actor.id);

  return (
    <div className="page-stack">
      <section className="hero-grid">
        <Card className="hero-card hero-card-primary">
          <span className="eyebrow">Workspace health</span>
          <h2>Keep team knowledge current, reviewable, and easy to trust.</h2>
          <p>
            This dashboard highlights featured documentation, active review work, and where each
            space is accumulating draft debt.
          </p>
          <div className="stats-grid">
            <div className="stat-box">
              <strong>{dashboard.stats.spaces}</strong>
              <span>Spaces</span>
            </div>
            <div className="stat-box">
              <strong>{dashboard.stats.totalPages}</strong>
              <span>Pages</span>
            </div>
            <div className="stat-box">
              <strong>{dashboard.stats.draftPages}</strong>
              <span>Active drafts</span>
            </div>
            <div className="stat-box">
              <strong>{dashboard.stats.pendingReview}</strong>
              <span>Pending review</span>
            </div>
          </div>
        </Card>

        <Card className="hero-card hero-card-secondary">
          <span className="eyebrow">How to study this app</span>
          <h3>Route files stay thin.</h3>
          <p>
            The interesting behavior lives in the service layer, policies, validation, and data
            shape. That is exactly where stronger code reviews usually spend their attention.
          </p>
          <Link href="/admin" className="button button-secondary">
            Inspect admin visibility
          </Link>
        </Card>
      </section>

      <section className="content-grid">
        <Card className="stack-md">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Featured pages</span>
              <h2>Most important docs right now</h2>
            </div>
          </div>
          {dashboard.featuredPages.length === 0 ? (
            <EmptyState
              title="No featured pages yet"
              description="Feature one or two cornerstone documents so the dashboard signals what teammates should trust first."
            />
          ) : (
            <div className="stack-md">
              {dashboard.featuredPages.map((page) => (
                <Link
                  key={page.id}
                  href={`/spaces/${page.space.slug}/pages/${page.slug}`}
                  className="list-card"
                >
                  <div className="list-card-header">
                    <strong>{page.title}</strong>
                    <Badge tone={page.status === "PUBLISHED" ? "success" : "warning"}>
                      {page.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <p>{page.summary}</p>
                  <div className="meta-row">
                    <span>{page.space.name}</span>
                    <span>Updated {formatRelativeDate(page.updatedAt)}</span>
                    <span>Owner: {page.updatedBy.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="stack-md">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Review queue</span>
              <h2>Pages waiting on a stronger reviewer</h2>
            </div>
            <Link href="/review" className="button button-ghost">
              Open queue
            </Link>
          </div>
          {dashboard.reviewQueue.length === 0 ? (
            <EmptyState
              title="No review work is waiting"
              description="That usually means either the docs are healthy or contributors are holding drafts locally."
            />
          ) : (
            <div className="stack-md">
              {dashboard.reviewQueue.map((page) => (
                <Link
                  key={page.id}
                  href={`/spaces/${page.space.slug}/pages/${page.slug}`}
                  className="list-card"
                >
                  <div className="list-card-header">
                    <strong>{page.title}</strong>
                    <Badge tone="warning">Needs review</Badge>
                  </div>
                  <p>{page.reviewRequests[0]?.note ?? page.summary}</p>
                  <div className="meta-row">
                    <span>{page.space.name}</span>
                    <span>Updated by {page.updatedBy.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </section>

      <section className="content-grid">
        <Card className="stack-md">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Spaces</span>
              <h2>Where knowledge is concentrated</h2>
            </div>
          </div>
          <div className="space-grid">
            {dashboard.spaces.map((space) => (
              <Link key={space.id} href={`/spaces/${space.slug}`} className="space-card">
                <div className="space-card-accent" style={{ backgroundColor: space.color }} />
                <strong>{space.name}</strong>
                <p>{space.description}</p>
                <div className="meta-row">
                  <span>{space.pages.length} pages</span>
                  <span>
                    {
                      space.pages.filter((page) => page.status !== "PUBLISHED").length
                    }{" "}
                    active drafts
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="stack-md">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Activity</span>
              <h2>Recent changes</h2>
            </div>
          </div>
          <div className="timeline">
            {dashboard.activity.map((event) => (
              <div key={event.id} className="timeline-item">
                <span className="timeline-dot" />
                <div>
                  <strong>{event.description}</strong>
                  <div className="meta-row">
                    <span>{event.space?.name ?? "Workspace"}</span>
                    <span>{formatRelativeDate(event.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
