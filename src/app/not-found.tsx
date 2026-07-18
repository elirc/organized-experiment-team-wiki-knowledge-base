import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-stack">
      <section className="card stack-md">
        <span className="eyebrow">Not found</span>
        <h1>The page you requested does not exist.</h1>
        <p className="lead">
          In a real product, this usually means the slug changed, the page was archived, or the
          current actor does not have access to the underlying space.
        </p>
        <div className="actions-row">
          <Link href="/" className="button">
            Return to dashboard
          </Link>
        </div>
      </section>
    </div>
  );
}
