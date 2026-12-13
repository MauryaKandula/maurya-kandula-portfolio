import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-main error-main">
      <section className="case-panel error-card">
        <p className="eyebrow">404 — Route Not Found</p>
        <h1>This coordinate is outside the portfolio.</h1>
        <p className="lede">
          The page you requested does not exist or has moved. Jump back to the interactive homepage, project archive, or
          hiring centre.
        </p>
        <div className="hero-cta">
          <Link href="/" className="btn btn-primary">Return Home</Link>
          <Link href="/projects" className="btn">Project Archive</Link>
          <Link href="/hire" className="btn">Hiring Centre</Link>
        </div>
      </section>
    </main>
  );
}
