import { formatDistanceToNowStrict } from "date-fns";

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function formatRelativeDate(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  return `${formatDistanceToNowStrict(date)} ago`;
}

export function formatAbsoluteDate(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function toTagList(input: string) {
  return Array.from(
    new Set(
      input
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean)
    )
  );
}

export function pickTagColor(name: string) {
  const palette = ["#dbeafe", "#dcfce7", "#fef3c7", "#fee2e2", "#ede9fe", "#cffafe"];
  const index =
    name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) % palette.length;

  return palette[index];
}
