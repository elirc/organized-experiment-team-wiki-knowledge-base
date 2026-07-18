import { notFound } from "next/navigation";

import { AccessDenied } from "@/components/app/access-denied";
import { PageEditorForm } from "@/components/app/page-editor-form";
import { Card } from "@/components/ui/card";
import { AppNotFoundError, ForbiddenError } from "@/lib/errors";
import { getCurrentActor } from "@/modules/auth/session";
import { getPageEditor } from "@/modules/knowledge-base/service";

type NewPageProps = {
  params: Promise<{ spaceSlug: string }>;
};

export default async function NewPage({ params }: NewPageProps) {
  const { spaceSlug } = await params;
  const actor = await getCurrentActor();
  const result = await getPageEditor(actor.id, spaceSlug)
    .then((editor) => ({ editor }))
    .catch((error) => ({ error }));

  if ("error" in result) {
    if (result.error instanceof AppNotFoundError) {
      notFound();
    }

    if (result.error instanceof ForbiddenError) {
      return <AccessDenied title="You cannot create pages in this space." />;
    }

    throw result.error;
  }

  const { editor } = result;

  return (
    <div className="page-stack">
      <Card className="stack-md">
        <span className="eyebrow">New page</span>
        <h1>Create a knowledge page in {editor.space.name}</h1>
        <p className="lead">
          A strong knowledge base page starts with a clear summary and an edit history that tells
          reviewers why the change exists.
        </p>
      </Card>

      <Card>
        <PageEditorForm spaceSlug={editor.space.slug} />
      </Card>
    </div>
  );
}
