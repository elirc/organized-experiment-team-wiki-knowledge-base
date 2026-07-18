import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatRelativeDate } from "@/lib/utils";
import { getCurrentActor } from "@/modules/auth/session";
import { getSearchResults } from "@/modules/knowledge-base/service";

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const actor = await getCurrentActor();
  const query = q?.trim() ?? "";
  const results = query ? await getSearchResults(actor.id, query) : [];

  return (
    <div className="page-stack">
      <Card className="stack-md">
        <span className="eyebrow">Search</span>
        <h1>Find knowledge across every space you can access</h1>
        <form className="search-strip">
          <input
            type="search"
            name="q"
            placeholder="Search runbooks, onboarding notes, architecture decisions..."
            defaultValue={query}
          />
          <button type="submit" className="button">
            Search
          </button>
        </form>
      </Card>

      <Card className="stack-md">
        {!query ? (
          <EmptyState
            title="Start with a search term"
            description="Search is permission-aware, so the results only include spaces and pages the current actor can read."
          />
        ) : results.length === 0 ? (
          <EmptyState
            title="No matching pages"
            description="Try a broader term or switch actors to understand how permissions shape visibility."
          />
        ) : (
          <div className="stack-md">
            {results.map((page) => (
              <Link key={page.id} href={`/spaces/${page.space.slug}/pages/${page.slug}`} className="list-card">
                <div className="list-card-header">
                  <strong>{page.title}</strong>
                  <Badge tone={page.status === "PUBLISHED" ? "success" : "warning"}>
                    {page.status.replace("_", " ")}
                  </Badge>
                </div>
                <p>{page.summary}</p>
                <div className="meta-row">
                  <span>{page.space.name}</span>
                  <span>Updated by {page.updatedBy.name}</span>
                  <span>{formatRelativeDate(page.updatedAt)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
