"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ForbiddenError } from "@/lib/errors";
import { getCurrentActor, setCurrentActor } from "@/modules/auth/session";
import {
  addComment,
  publishPage,
  requestReview,
  savePage
} from "@/modules/knowledge-base/service";
import {
  commentSchema,
  pageEditorSchema,
  publishSchema,
  reviewRequestSchema,
  type PageEditorFormState
} from "@/modules/knowledge-base/schemas";

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function switchActorAction(formData: FormData) {
  const actorId = getString(formData, "actorId");
  const redirectTo = getString(formData, "redirectTo") || "/";

  await setCurrentActor(actorId);
  revalidatePath("/");
  redirect(redirectTo);
}

export async function upsertPageAction(
  _previousState: PageEditorFormState,
  formData: FormData
): Promise<PageEditorFormState> {
  const parsed = pageEditorSchema.safeParse({
    pageId: getString(formData, "pageId") || undefined,
    spaceSlug: getString(formData, "spaceSlug"),
    title: getString(formData, "title"),
    summary: getString(formData, "summary"),
    content: getString(formData, "content"),
    changeSummary: getString(formData, "changeSummary"),
    tagNames: getString(formData, "tagNames"),
    isFeatured: formData.get("isFeatured") === "on"
  });

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;

    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: {
        title: flattened.title?.[0],
        summary: flattened.summary?.[0],
        content: flattened.content?.[0],
        changeSummary: flattened.changeSummary?.[0]
      }
    };
  }

  try {
    const actor = await getCurrentActor();
    const result = await savePage(actor.id, parsed.data);

    revalidatePath("/");
    revalidatePath(`/spaces/${result.spaceSlug}`);
    redirect(`/spaces/${result.spaceSlug}/pages/${result.slug}`);
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof ForbiddenError
          ? error.message
          : "Something went wrong while saving this page."
    };
  }
}

export async function requestReviewAction(formData: FormData) {
  const parsed = reviewRequestSchema.safeParse({
    pageId: getString(formData, "pageId"),
    note: getString(formData, "note")
  });

  const returnPath = getString(formData, "returnPath") || "/";

  if (!parsed.success) {
    redirect(`${returnPath}?error=review-note`);
  }

  const actor = await getCurrentActor();
  await requestReview(actor.id, parsed.data.pageId, parsed.data.note);
  revalidatePath(returnPath);
  revalidatePath("/review");
  redirect(returnPath);
}

export async function publishPageAction(formData: FormData) {
  const parsed = publishSchema.safeParse({
    pageId: getString(formData, "pageId"),
    changeSummary: getString(formData, "changeSummary")
  });

  const returnPath = getString(formData, "returnPath") || "/";

  if (!parsed.success) {
    redirect(`${returnPath}?error=publish-summary`);
  }

  const actor = await getCurrentActor();
  await publishPage(actor.id, parsed.data.pageId, parsed.data.changeSummary);
  revalidatePath(returnPath);
  revalidatePath("/");
  revalidatePath("/review");
  redirect(returnPath);
}

export async function addCommentAction(formData: FormData) {
  const parsed = commentSchema.safeParse({
    pageId: getString(formData, "pageId"),
    body: getString(formData, "body")
  });

  const returnPath = getString(formData, "returnPath") || "/";

  if (!parsed.success) {
    redirect(`${returnPath}?error=comment`);
  }

  const actor = await getCurrentActor();
  await addComment(actor.id, parsed.data.pageId, parsed.data.body);
  revalidatePath(returnPath);
  redirect(returnPath);
}
