import { AccessDenied } from "@/components/app/access-denied";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ForbiddenError } from "@/lib/errors";
import { formatRelativeDate } from "@/lib/utils";
import { getCurrentActor } from "@/modules/auth/session";
import { getAdminOverview } from "@/modules/knowledge-base/service";

export default async function AdminPage() {
  const actor = await getCurrentActor();
  const result = await getAdminOverview(actor.id)
    .then((data) => ({ data }))
    .catch((error) => ({ error }));

  if ("error" in result) {
    if (result.error instanceof ForbiddenError) {
      return (
        <AccessDenied title="Admin visibility is reserved for workspace admins." description="This route exists to keep permission logic legible during development and review." />
      );
    }

    throw result.error;
  }

  const { data } = result;

  return (
    <div className="page-stack">
      <Card className="stack-md">
        <span className="eyebrow">Admin visibility</span>
        <h1>Workspace roles, space membership, and audit trace</h1>
        <p className="lead">
          This page makes authorization less magical by showing where access actually comes from.
        </p>
      </Card>

      <div className="content-grid">
        <Card className="stack-md">
          <span className="eyebrow">Users</span>
          <div className="stack-md">
            {data.users.map((user) => (
              <div key={user.id} className="list-card">
                <div className="list-card-header">
                  <strong>{user.name}</strong>
                  <Badge tone={user.workspaceRole === "ADMIN" ? "info" : "neutral"}>
                    {user.workspaceRole}
                  </Badge>
                </div>
                <p>{user.title}</p>
                <div className="tag-row">
                  {user.memberships.map((membership) => (
                    <span key={membership.id} className="tag">
                      {membership.space.name}: {membership.role}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="stack-md">
          <span className="eyebrow">Space health</span>
          <div className="stack-md">
            {data.spaces.map((space) => (
              <div key={space.id} className="list-card">
                <div className="list-card-header">
                  <strong>{space.name}</strong>
                  <span className="muted">{space.pages.length} pages</span>
                </div>
                <p>{space.description}</p>
                <div className="tag-row">
                  {space.members.map((member) => (
                    <span key={member.id} className="tag">
                      {member.user.name}: {member.role}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="stack-md">
        <span className="eyebrow">Audit trail</span>
        <div className="timeline">
          {data.activity.map((event) => (
            <div key={event.id} className="timeline-item">
              <span className="timeline-dot" />
              <div>
                <strong>{event.description}</strong>
                <div className="meta-row">
                  <span>{event.actor.name}</span>
                  <span>{event.space?.name ?? "Workspace"}</span>
                  <span>{formatRelativeDate(event.createdAt)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
