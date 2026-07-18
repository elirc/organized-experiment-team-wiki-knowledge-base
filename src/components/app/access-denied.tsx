import Link from "next/link";

import { Card } from "@/components/ui/card";

export function AccessDenied({
  title = "You do not have access to this area.",
  description = "Permissions are enforced on the server, so even bookmarked routes stay protected."
}: {
  title?: string;
  description?: string;
}) {
  return (
    <Card className="stack-lg">
      <span className="eyebrow">Access boundary</span>
      <h1>{title}</h1>
      <p className="muted">{description}</p>
      <div className="actions-row">
        <Link href="/" className="button">
          Return to dashboard
        </Link>
      </div>
    </Card>
  );
}
