"use client";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="page-main error-main">
      <section className="case-panel error-card">
        <p className="eyebrow">Runtime Recovery</p>
        <h1>Something interrupted rendering.</h1>
        <p className="lede">
          {error.message || "An unexpected client error occurred. You can retry or switch straight to Engineer Mode."}
        </p>
        <div className="hero-cta">
          <button type="button" className="btn btn-primary" onClick={() => reset()}>
            Retry Render
          </button>
          <Link href="/?mode=engineer" className="btn">
            Open Engineer Mode
          </Link>
        </div>
      </section>
    </main>
  );
}
