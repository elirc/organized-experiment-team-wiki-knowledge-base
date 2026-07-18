import { z } from "zod";

export const pageEditorSchema = z.object({
  pageId: z.string().optional(),
  spaceSlug: z.string().min(1),
  title: z.string().trim().min(4, "Title must be at least 4 characters."),
  summary: z.string().trim().min(12, "Summary must be at least 12 characters."),
  content: z.string().trim().min(40, "Content must be at least 40 characters."),
  changeSummary: z.string().trim().min(4, "Add a short summary for reviewers."),
  tagNames: z.string().default(""),
  isFeatured: z.boolean().default(false)
});

export const commentSchema = z.object({
  pageId: z.string().min(1),
  body: z.string().trim().min(3, "Comment must be at least 3 characters.")
});

export const reviewRequestSchema = z.object({
  pageId: z.string().min(1),
  note: z.string().trim().min(6, "Review note must be at least 6 characters.")
});

export const publishSchema = z.object({
  pageId: z.string().min(1),
  changeSummary: z.string().trim().min(4, "Publish summary must be at least 4 characters.")
});

export type PageEditorInput = z.infer<typeof pageEditorSchema>;

export type PageEditorFormState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof PageEditorInput, string>>;
};

export const initialPageEditorFormState: PageEditorFormState = {
  status: "idle"
};
