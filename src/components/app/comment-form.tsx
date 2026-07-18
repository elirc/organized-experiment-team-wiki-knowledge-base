import { addCommentAction } from "@/app/actions";

export function CommentForm({ pageId, returnPath }: { pageId: string; returnPath: string }) {
  return (
    <form action={addCommentAction} className="stack-md">
      <input type="hidden" name="pageId" value={pageId} />
      <input type="hidden" name="returnPath" value={returnPath} />
      <label className="field">
        <span>Comment</span>
        <textarea
          name="body"
          rows={4}
          placeholder="Add review notes, follow-up questions, or context for the next editor."
          required
        />
      </label>
      <div className="actions-row">
        <button type="submit" className="button">
          Add comment
        </button>
      </div>
    </form>
  );
}
