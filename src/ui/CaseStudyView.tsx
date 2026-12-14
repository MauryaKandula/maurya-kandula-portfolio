"use client";
import Link from "next/link";
import { projects, caseStudies, caseStudySlugs, type CaseStudy } from "@/content";
import ArchitectureDiagram from "./ArchitectureDiagram";
import MagneticLink from "./MagneticLink";
import ProjectPreview from "./previews/ProjectPreview";

export default function CaseStudyView({ study }: { study: CaseStudy }) {
  const stack = (tech: string) => tech.replace(/\s+\d+.*$/, "").replace(" WAL", "").replace(" YuNet", "");
  const current = projects.find(p => p.slug === study.slug)?.stack.map(stack) ?? [];
  const related = projects.filter(p => p.hasCaseStudy && p.slug !== study.slug)
    .map(p => ({ p, shared: p.stack.map(stack).filter(t => current.includes(t)) }))
    .filter(item => item.shared.length)
    .sort((a, b) => b.shared.length - a.shared.length).slice(0, 2);
  const idx = caseStudySlugs.indexOf(study.slug);
  const prevSlug = idx > 0 ? caseStudySlugs[idx - 1] : null;
  const nextSlug = idx >= 0 && idx < caseStudySlugs.length - 1 ? caseStudySlugs[idx + 1] : null;

  return (
    <main className="page-main case-main">
      <nav className="breadcrumb mono" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/projects">Archive</Link>
        <span>/</span>
        <span>{study.title}</span>
      </nav>

      <header className="case-hero">
        <div className="exhibit-meta">
          <span className="status-pill">{study.status}</span>
          <span className="mono muted-tag">{study.categories.join(" · ")}</span>
        </div>
        <h1>{study.title}</h1>
        <p className="case-subtitle">{study.subtitle}</p>
        <p className="lede">{study.overview}</p>

        <div className="hero-cta">
          {study.links.repo && (
            <MagneticLink primary href={study.links.repo} target="_blank" rel="noreferrer" cursor="GitHub">
              Source Repository ↗
            </MagneticLink>
          )}
          {study.links.release && (
            <MagneticLink href={study.links.release} target="_blank" rel="noreferrer" cursor="Release">
              Published Release ↗
            </MagneticLink>
          )}
          {study.links.live && (
            <MagneticLink href={study.links.live} target="_blank" rel="noreferrer" cursor="Live">
              Live Deployment ↗
            </MagneticLink>
          )}
          <MagneticLink href="/projects" cursor="Archive">
            All Projects
          </MagneticLink>
        </div>
      </header>

      {/* Interactive preview module */}
      <section className="case-section" aria-labelledby="cs-preview">
        <h2 id="cs-preview">Interactive System Preview</h2>
        <ProjectPreview kind={study.previewKind} />
      </section>

      {/* Problem & Solution */}
      <section className="case-two-col" aria-label="Problem and Solution">
        <div className="case-panel">
          <h2>Problem Statement</h2>
          <p>{study.problemStatement}</p>
        </div>
        <div className="case-panel">
          <h2>Engineering Solution</h2>
          <p>{study.solution}</p>
        </div>
      </section>

      {/* Architecture */}
      <section className="case-section" aria-labelledby="cs-arch">
        <h2 id="cs-arch">System Architecture</h2>
        <p className="case-lead-copy">{study.architectureSummary}</p>
        <ArchitectureDiagram nodes={study.architectureNodes} edges={study.architectureEdges} title={study.title} />
      </section>

      {/* Data Flow & Implementation */}
      <section className="case-two-col" aria-label="Implementation and Data Flow">
        <div className="case-panel">
          <h2>Implementation Details</h2>
          <ul className="case-list">
            {study.implementationDetails.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div className="case-panel">
          <h2>Data Flow</h2>
          <ol className="case-ordered">
            {study.dataFlow.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </section>

      {/* Technology Selection */}
      <section className="case-section" aria-labelledby="cs-tech">
        <h2 id="cs-tech">Technology Selection</h2>
        <div className="case-table-wrap">
          <table className="case-table">
            <thead>
              <tr>
                <th>Technology</th>
                <th>Role</th>
                <th>Engineering Rationale</th>
              </tr>
            </thead>
            <tbody>
              {study.technologySelection.map((row) => (
                <tr key={row.tech}>
                  <td className="mono">{row.tech}</td>
                  <td>{row.role}</td>
                  <td>{row.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Engineering Decisions & Challenges */}
      <section className="case-two-col" aria-label="Decisions and Tradeoffs">
        <div className="case-panel">
          <h2>Important Engineering Decisions</h2>
          <ul className="case-kv-list">
            {study.engineeringDecisions.map((item) => (
              <li key={item.decision}>
                <strong>{item.decision}</strong>
                <span>{item.reasoning}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="case-panel">
          <h2>Challenges & Trade-offs</h2>
          <ul className="case-kv-list">
            {study.challengesAndTradeoffs.map((item) => (
              <li key={item.challenge}>
                <strong>{item.challenge}</strong>
                <span>{item.tradeoff}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Testing & Actual Results */}
      <section className="case-section" aria-labelledby="cs-results">
        <h2 id="cs-results">Testing, Evaluation & Actual Results</h2>
        <p className="case-lead-copy">{study.testingAndEvaluation}</p>
        <div className="metrics-grid">
          {study.actualResults.map((m) => (
            <div key={m.metric} className="metric-card">
              <span className="mono metric-label">{m.metric}</span>
              <strong>{m.value}</strong>
              <p>{m.context}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Visual Assets (verified repository screenshots / diagrams) */}
      <section className="case-section" aria-labelledby="cs-assets">
        <h2 id="cs-assets">Repository Diagrams & Assets</h2>
        <div className="assets-grid">
          {study.visualAssets.map((a) => (
            <figure key={a.label} className="asset-card">
              {a.src ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img referrerPolicy="no-referrer" src={a.src} alt={`${study.title} — ${a.label}`} loading="lazy" />
              ) : null}
              <figcaption>
                <strong>{a.label}</strong>
                <span className="mono">{a.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Limitations & Future Improvements */}
      <section className="case-two-col" aria-label="Limitations and Future Improvements">
        <div className="case-panel case-limit-box">
          <h2>Documented Limitations</h2>
          <ul className="case-list">
            {study.limitations.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
        <div className="case-panel">
          <h2>Future Improvements</h2>
          <ul className="case-list">
            {study.futureImprovements.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 && <section className="case-section" aria-labelledby="related">
        <h2 id="related">Related engineering work</h2>
        <div className="strengths-grid">
          {related.map(({ p, shared }) => <Link key={p.slug} className="strength-card" href={`/work/${p.slug}`}>
            <h3>{p.name} ↗</h3><p>Also built with {shared.join(" · ")}</p>
          </Link>)}
        </div>
      </section>}

      {/* Case Study Pagination */}
      <nav className="case-pager" aria-label="Case study pagination">
        {prevSlug ? (
          <Link href={`/work/${prevSlug}`} className="btn">
            ← {caseStudies[prevSlug].title}
          </Link>
        ) : (
          <span />
        )}
        {nextSlug && (
          <Link href={`/work/${nextSlug}`} className="btn btn-primary">
            Next: {caseStudies[nextSlug].title} →
          </Link>
        )}
      </nav>
    </main>
  );
}
