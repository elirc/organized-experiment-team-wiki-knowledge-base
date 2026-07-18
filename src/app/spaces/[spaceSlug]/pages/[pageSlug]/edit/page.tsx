import { notFound } from "next/navigation";

import { AccessDenied } from "@/components/app/access-denied";
import { PageEditorForm } from "@/components/app/page-editor-form";
import { Card } from "@/components/ui/card";
import { AppNotFoundError, ForbiddenError } from "@/lib/errors";
import { getCurrentActor } from "@/modules/auth/session";
import { getPageEditor } from "@/modules/knowledge-base/service";

type EditPageProps = {
  params: Promise<{ spaceSlug: string; pageSlug: string }>;
};

export default async function EditPage({ params }: EditPageProps) {
  const { spaceSlug, pageSlug } = await params;
  const actor = await getCurrentActor();
  const result = await getPageEditor(actor.id, spaceSlug, pageSlug)
    .then((editor) => ({ editor }))
    .catch((error) => ({ error }));

  if ("error" in result) {
    if (result.error instanceof AppNotFoundError) {
      notFound();
    }

    if (result.error instanceof ForbiddenError) {
      return <AccessDenied title="You cannot edit this page." />;
    }

    throw result.error;
  }

  const { editor } = result;

  return (
    <div className="page-stack">
      <Card className="stack-md">
        <span className="eyebrow">Edit draft</span>
        <h1>{editor.page?.title}</h1>
        <p className="lead">
          Keep the route focused on data-loading and permissions. The form owns input state, and
          the service layer owns workflow transitions.
        </p>
      </Card>

      <Card>
        <PageEditorForm spaceSlug={editor.space.slug} page={editor.page} />
      </Card>
    </div>
  );
}
