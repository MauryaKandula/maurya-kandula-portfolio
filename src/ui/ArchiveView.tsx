"use client";
import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ARCHIVE_CATEGORIES, projects, type ArchiveCategory, type ProjectStatus } from "@/content";
import MagneticLink from "./MagneticLink";
import MoreToCome from "./MoreToCome";
import ProjectPreview from "./previews/ProjectPreview";

const STATUS_OPTIONS: ("All" | ProjectStatus)[] = [
  "All",
  "In Active Development",
  "Released",
  "Deployed",
  "Working Prototype",
  "Development Preview",
  "Experimental Research",
  "Academic Project",
  "Concept",
];

const TECH_OPTIONS = [
  "All",
  "Linux", "Rust", "FAISS", "Ollama", "Qt",
  "TypeScript",
  "Python",
  "React",
  "PyQt6",
  "Electron",
  "Express",
  "SQLite",
  "TensorFlow",
  "OpenCV",
  "MediaPipe",
  "scikit-learn",
  "Colyseus",
];

function ArchiveRoute() {
  const search = useSearchParams();
  return <ArchiveContent key={search.get("show")} />;
}

export default function ArchiveView() {
  return <Suspense fallback={<ArchiveContent />}><ArchiveRoute /></Suspense>;
}

function ArchiveContent() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ArchiveCategory>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | ProjectStatus>("All");
  const [techFilter, setTechFilter] = useState<string>("All");
  const [expandedSlug, setExpandedSlug] = useState<string | null>("xero");

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: projects.length };
    for (const c of ARCHIVE_CATEGORIES) {
      if (c === "All") continue;
      map[c] = projects.filter((p) => p.categories.includes(c)).length;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tf = techFilter.toLowerCase();
    return [...projects].sort((a,b) => Number(b.slug === "xero-os") - Number(a.slug === "xero-os")).filter((p) => {
      if (category !== "All" && !p.categories.includes(category)) return false;
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (techFilter !== "All" && !p.stack.some((s) => s.toLowerCase().includes(tf))) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q)) ||
        p.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [query, category, statusFilter, techFilter]);

  const resetAll = () => {
    setQuery("");
    setCategory("All");
    setStatusFilter("All");
    setTechFilter("All");
  };

  return (
    <main className="page-main">
      <section className="page-hero">
        <p className="eyebrow">Project Archive · {projects.length} Public Verified Entries</p>
        <h1>Complete Project Library</h1>
        <p className="lede">
          Every public software, AI, computer vision, desktop, game, and research entry verified against its repository,
          releases, and documented evaluation limits. Filter by domain, technology, or completion status.
        </p>

        <div className="archive-controls">
          <div className="archive-search-row">
            <label className="search-box">
              <span className="sr-only">Search projects</span>
              <input
                type="search"
                placeholder="Search by project, stack, status, or domain..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>

            <label className="select-box">
              <span className="mono">Technology</span>
              <select value={techFilter} onChange={(e) => setTechFilter(e.target.value)} aria-label="Filter by technology">
                {TECH_OPTIONS.map((t) => (
                  <option key={t} value={t}>{t === "All" ? "All Technologies" : t}</option>
                ))}
              </select>
            </label>

            <label className="select-box">
              <span className="mono">Status</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "All" | ProjectStatus)}
                aria-label="Filter by project status"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s === "All" ? "All Statuses" : s}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="filter-pills" role="group" aria-label="Filter projects by domain">
            {ARCHIVE_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                className={`filter-pill ${category === c ? "is-on" : ""}`}
                onClick={() => setCategory(c)}
              >
                <span>{c}</span>
                <span className="mono">{counts[c] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="archive-results" aria-live="polite">
        <div className="archive-meta-bar">
          <p className="mono results-count">
            Showing {filtered.length} of {projects.length} projects
            {category !== "All" ? ` · ${category}` : ""}
            {techFilter !== "All" ? ` · ${techFilter}` : ""}
            {statusFilter !== "All" ? ` · ${statusFilter}` : ""}
          </p>
          {(category !== "All" || techFilter !== "All" || statusFilter !== "All" || query.trim()) && (
            <button type="button" className="btn-ghost" onClick={resetAll}>
              Clear filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-box">
            <p>No projects match the active domain, technology, and status combination.</p>
            <button type="button" className="btn" onClick={resetAll}>
              Reset filters
            </button>
          </div>
        ) : (
          <div className="archive-grid">
            {filtered.map((p) => {
              const isOpen = expandedSlug === p.slug;
              return (
                <article key={p.slug} id={p.slug} className="archive-card">
                  <div className="exhibit-meta">
                    <span className="status-pill">{p.status}</span>
                    <span className="mono muted-tag">{p.categories.join(" · ")}</span>
                  </div>
                  <h2>{p.name}</h2>
                  <p className="exhibit-sub">{p.subtitle}</p>
                  <p className="exhibit-summary">{p.summary}</p>
                  {p.metricsSummary && <p className="exhibit-metric mono">{p.metricsSummary}</p>}
                  <p className="exhibit-limit">{p.limitationNote}</p>

                  {p.slug === "xero-os" && <Link href="/#xero-os" className="btn">Explore planned architecture ↗</Link>}
                  <div className="stack-row">
                    {p.stack.map((tech) => (
                      <span key={tech} className="stack-chip">{tech}</span>
                    ))}
                  </div>

                  <div className="exhibit-actions">
                    {p.hasCaseStudy && (
                      <MagneticLink primary href={`/work/${p.slug}`} cursor="Read">
                        Case Study
                      </MagneticLink>
                    )}
                    {p.repoUrl && (
                      <MagneticLink href={p.repoUrl} target="_blank" rel="noreferrer" cursor="GitHub">
                        GitHub ↗
                      </MagneticLink>
                    )}
                    {p.releaseUrl && (
                      <MagneticLink href={p.releaseUrl} target="_blank" rel="noreferrer" cursor="Release">
                        Release ↗
                      </MagneticLink>
                    )}
                    {p.liveUrl && (
                      <MagneticLink href={p.liveUrl} target="_blank" rel="noreferrer" cursor="Live">
                        Live Demo ↗
                      </MagneticLink>
                    )}
                    <button
                      type="button"
                      className="btn-ghost"
                      aria-expanded={isOpen}
                      onClick={() => setExpandedSlug(isOpen ? null : p.slug)}
                    >
                      {isOpen ? "Hide Preview" : "Interactive Preview"}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="archive-preview-slot">
                      <ProjectPreview kind={p.previewKind} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <div className="more-section-slot">
          <MoreToCome />
        </div>

        <div className="archive-foot-cta">
          <Link href="/lab" className="btn">Explore Interactive Engineering Lab →</Link>
          <Link href="/hire" className="btn btn-primary">Open Hiring Centre →</Link>
        </div>
      </section>
    </main>
  );
}
