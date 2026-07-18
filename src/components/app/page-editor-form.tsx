"use client";

import { useActionState } from "react";

import { upsertPageAction } from "@/app/actions";
import {
  initialPageEditorFormState,
  type PageEditorFormState
} from "@/modules/knowledge-base/schemas";

type PageEditorFormProps = {
  spaceSlug: string;
  page?: {
    id: string;
    title: string;
    summary: string;
    content: string;
    isFeatured: boolean;
    tags: Array<{ tag: { name: string } }>;
  } | null;
};

export function PageEditorForm({ spaceSlug, page }: PageEditorFormProps) {
  const [state, formAction, isPending] = useActionState<PageEditorFormState, FormData>(
    upsertPageAction,
    initialPageEditorFormState
  );

  return (
    <form action={formAction} className="editor-form">
      <input type="hidden" name="spaceSlug" value={spaceSlug} />
      {page ? <input type="hidden" name="pageId" value={page.id} /> : null}

      <div className="form-grid">
        <label className="field field-span-2">
          <span>Title</span>
          <input name="title" defaultValue={page?.title ?? ""} placeholder="Service Boundary Guidelines" />
          {state.fieldErrors?.title ? <small className="field-error">{state.fieldErrors.title}</small> : null}
        </label>

        <label className="field field-span-2">
          <span>Summary</span>
          <textarea
            name="summary"
            rows={3}
            defaultValue={page?.summary ?? ""}
            placeholder="What should a teammate learn from this page in under 20 seconds?"
          />
          {state.fieldErrors?.summary ? (
            <small className="field-error">{state.fieldErrors.summary}</small>
          ) : null}
        </label>

        <label className="field field-span-2">
          <span>Content</span>
          <textarea
            name="content"
            rows={18}
            defaultValue={page?.content ?? ""}
            placeholder="Use headings, short paragraphs, and bullet lists to keep internal docs easy to scan."
          />
          {state.fieldErrors?.content ? (
            <small className="field-error">{state.fieldErrors.content}</small>
          ) : null}
        </label>

        <label className="field">
          <span>Tags</span>
          <input
            name="tagNames"
            defaultValue={page?.tags.map((item) => item.tag.name).join(", ") ?? ""}
            placeholder="Architecture, Runbook, Onboarding"
          />
        </label>

        <label className="field">
          <span>Change summary</span>
          <input name="changeSummary" placeholder="What changed in this edit?" />
          {state.fieldErrors?.changeSummary ? (
            <small className="field-error">{state.fieldErrors.changeSummary}</small>
          ) : null}
        </label>

        <label className="field checkbox-field field-span-2">
          <input name="isFeatured" type="checkbox" defaultChecked={page?.isFeatured ?? false} />
          <span>Feature this page on the dashboard</span>
        </label>
      </div>

      {state.message ? <p className="form-message">{state.message}</p> : null}

      <div className="actions-row">
        <button type="submit" className="button" disabled={isPending}>
          {isPending ? "Saving..." : page ? "Save draft" : "Create page"}
        </button>
      </div>
    </form>
  );
}
