"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { coreStrengths, identity, projects, milestones, journeys } from "@/data/projects";
import { MOTION, motionDuration } from "@/engine/motionConfig";
import { withBase } from "@/lib/siteConfig";
import { attachOceanPath } from "@/engine/oceanPath";
import { Encounter, useDescent } from "./Descent";
import Chapters from "./Chapters";
import Flagships from "./Flagships";
import Frontier from "./Frontier";
import GitHubFeed from "./GitHubFeed";
import MagneticLink from "./MagneticLink";
import { usePortfolioMode } from "./ModeContext";
import MoreToCome from "./MoreToCome";
import ProjectPreview from "./previews/ProjectPreview";
import SkillsNetwork from "./SkillsNetwork";
import { SplitText, useTextDistortion } from "./SplitText";

const LAB_HIGHLIGHTS = [
  { title: "Fluid Advection & Curl", detail: "Interactive 2D Navier-Stokes curl-field canvas tied to pointer sweeps.", slug: "fluid" },
  { title: "SHA-256 File Grouping", detail: "Web Crypto byte-size pre-filtering & hashing pipeline from DuplicateCleaner.", slug: "sha256" },
  { title: "Facial Landmarks (EAR/MAR)", detail: "Real-time drowsiness geometry thresholds from Drive Safe AI.", slug: "landmarks" },
  { title: "ML Benchmarks & PCA", detail: "Interactive UCI Digit leaderboard & K-Means/GMM k=2..8 sweep.", slug: "ml" },
];

export default function HomeView() {
  const { immersive, reduced } = usePortfolioMode();
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useDescent(root, immersive && !reduced);

  useTextDistortion(title, immersive && !reduced);

  useEffect(() => {
    if (!immersive || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (window.innerWidth > 960) {
        gsap.utils.toArray<HTMLElement>(".exhibit-card:not(.is-paired) .exhibit-preview").forEach(el => {
          const shift = el.closest(".is-flipped") ? -16 : 16;
          gsap.fromTo(el, { x: shift, y: 14 }, { x: -shift, y: -14, ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: MOTION.routeTransition.duration } });
        });
      }
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.from(el, {
          x: el.matches(".exhibit-card") && window.innerWidth > 960 ? (el.matches(".is-flipped") ? -1 : 1) * MOTION.projectReveal.x : 0,
          y: MOTION.projectReveal.y,
          opacity: 0,
          duration: motionDuration(MOTION.projectReveal.duration),
          ease: MOTION.projectReveal.ease,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 89%", once: true },
        });
      });
    }, root);

    return () => {
      ctx.revert();
    };
  }, [immersive, reduced]);

  useEffect(() => immersive && !reduced ? attachOceanPath() : undefined, [immersive, reduced]);

  const featured = projects.filter((p) => p.featured);
  const resumeHref = withBase(identity.resumePdf);

  return (
    <main ref={root} className="home-main">
      <Chapters />
      {/* HERO */}
      <section id="surface" className="hero" aria-labelledby="hero-title">
        <Encounter />
        <div className="hero-inner">
          <div className="hero-content">
            <h1 tabIndex={-1} id="hero-title" ref={title}>
              <span className="name">{identity.name}</span>
              <span className="tagline" aria-label={identity.tagline.join(" ")}>
                {identity.tagline.map((w) => (
                  <span className="tl" key={w}>
                    <SplitText text={w} />
                  </span>
                ))}
              </span>
            </h1>
            <p className="roles">{identity.roles}</p>
            <p className="hero-intro">{identity.intro}</p>
            <div className="hero-cta">
              <MagneticLink primary href="#work" cursor="Explore">Explore Work</MagneticLink>
              <MagneticLink href="/hire" cursor="Hire">Hire Me</MagneticLink>
              <MagneticLink href={resumeHref} download="Maurya_Kandula_Resume.pdf" cursor="PDF">Download Resume</MagneticLink>
              <MagneticLink href={identity.github} target="_blank" rel="noreferrer" cursor="GitHub">GitHub</MagneticLink>
              <MagneticLink href="#contact" cursor="Contact">Contact</MagneticLink>
            </div>
            {immersive && (
              <div className="hero-subbar">
                <p className="hint" aria-hidden="true">Hold MK to turn it · Scroll to explore</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="descent" className="block ocean-descent" aria-labelledby="descent-h">
        <div><p className="eyebrow">02 / Descent</p><h2 id="descent-h">Beneath the surface,<br />every detail matters.</h2>
        <p className="lede">Explore the systems behind the interface. Hold the titanium insignia to turn it, or follow the current into the work.</p></div>
      </section>

      {/* CORE STRENGTHS */}
      <section id="current" className="block strengths-band" aria-labelledby="strengths-h">
        <div className="reveal">
          <p className="eyebrow">03 / Current · Engineering Focus</p>
          <h2 id="strengths-h">From desktop tools to real-time AI.</h2>
          <p className="lede">I care about the moments when a connection drops, a file changes or a model gets it wrong. That’s where I start designing the fallback.</p>
          <nav className="journeys" aria-label="Choose a path">
            {journeys.map(([name, href]) => <Link key={name} href={href}>{name} ↗</Link>)}
          </nav>
        </div>
        <div className="strengths-grid">
          {coreStrengths.map((s) => (
            <Link key={s.title} href={s.anchor} className="strength-card reveal" data-cursor="Inspect">
              <h3>{s.title}</h3>
              <p>{s.detail}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* SELECTED WORK */}
      <section id="work" className="block" aria-labelledby="work-h">
        <div className="section-head-row reveal">
          <div>
            <p className="eyebrow">04 / Discovery · Selected Work</p>
            <h2 id="work-h">Selected engineering work.</h2>
          </div>
          <MagneticLink href="/projects" cursor="All">Browse All {projects.length} Projects →</MagneticLink>
        </div>

        <Flagships />
        <div className="exhibition-list">
          {featured.map((p, idx) => (
            <article key={p.slug} className={`exhibit-card reveal ${idx % 2 === 1 ? "is-flipped" : ""}${[2, 3, 6, 7].includes(idx) ? " is-paired" : ""}`}>
              <div className="exhibit-copy">
                <div className="exhibit-meta">
                  <span className="idx mono">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="status-pill">{p.status}</span>
                  <span className="mono muted-tag">{p.categories.join(" · ")}</span>
                </div>
                <h3>{p.name}</h3>
                <p className="exhibit-sub">{p.subtitle}</p>
                <p className="exhibit-summary">{p.summary}</p>
                {p.metricsSummary && <p className="exhibit-metric mono">{p.metricsSummary}</p>}
                <p className="exhibit-limit">{p.limitationNote}</p>
                {p.slug === "angel-x" && <p className="exhibit-limit">Productivity use only. Ask everyone involved before capturing audio or transcripts.</p>}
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
                      Live Site ↗
                    </MagneticLink>
                  )}
                </div>
              </div>
              <div className="exhibit-preview">
                <div className="instrument"><span>Interactive preview</span><span>{p.name} / {String(idx + 1).padStart(2, "0")}</span></div>
                <ProjectPreview kind={p.previewKind} />
              </div>
            </article>
          ))}

          {/* Signature "More Projects in Development" Interactive Experience */}
          <div className="reveal">
            <MoreToCome />
          </div>
        </div>
      </section>

      {/* INTERACTIVE TECHNICAL SKILLS NETWORK */}
      <section id="skills" className="block" aria-labelledby="skills-h">
        <p className="eyebrow reveal">02.1 / Skills · Technology and evidence</p>
        <h2 id="skills-h" className="reveal">Select any technology to inspect real repository proof.</h2>
        <div className="reveal">
          <SkillsNetwork />
        </div>
      </section>

      {/* ENGINEERING LAB TEASER */}
      <section id="lab-preview" className="block" aria-labelledby="lab-h">
        <div className="section-head-row reveal">
          <div>
            <p className="eyebrow">05 / Abyss · Engineering Lab</p>
            <h2 id="lab-h">Run the experiments.</h2>
          </div>
          <MagneticLink primary href="/lab" cursor="Open Lab">Open Full Lab (8 Modules) →</MagneticLink>
        </div>
        <div className="lab-teaser-grid">
          {LAB_HIGHLIGHTS.map((item) => (
            <Link key={item.slug} href={`/lab#${item.slug}`} className="strength-card reveal" data-cursor="Simulate">
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </Link>
          ))}
        </div>
      </section>

      <Frontier />

      {/* COMPLETE PROFESSIONAL IDENTITY / ABOUT */}
      <section id="about" className="block about-band" aria-labelledby="about-h">
        <p className="eyebrow reveal">04.1 / About &amp; Background</p>
        <h2 id="about-h" className="reveal">{identity.fullName}</h2>
        <ol className="milestones reveal" aria-label="Education and releases in UTC">
          {milestones.map(item => <li key={item.title}>
            <Link href={item.href}><span className="mono">{item.date}</span>
              <strong>{item.title} ↗</strong><span>{item.detail}</span></Link>
          </li>)}
        </ol>
        <div className="about-grid">
          <div className="about-card reveal">
            <h3>Education &amp; Undergraduate Profile</h3>
            <p className="lede">{identity.degree} at {identity.university} ({identity.educationPeriod}).</p>
            <p>{identity.academicProfile}</p>
          </div>
          <div className="about-card reveal">
            <h3>Verified Internship &amp; Hackathon Work</h3>
            <p>
              Completed AIML internship tracks building reproducible scikit-learn benchmarks (97.11% writer-separated UCI
              digit accuracy; 14-run wholesale clustering stability analysis) and the MediaPipe-based Drive Safe AI lab.
              Actively participates in rapid-build hackathons focused on shipping usable web and desktop software.
            </p>
          </div>
          <div className="about-card reveal">
            <h3>Engineering Philosophy &amp; Milestones</h3>
            <p>{identity.aboutPhilosophy}</p>
            <p className="about-career">
              Evidence-backed builds: CyberNotes v2.1.0 &amp; Angel X v1.0.0 public releases, ChocoTreat live storefront,
              13 public non-fork repositories, and automated test suites (pytest, Vitest, Playwright).
            </p>
          </div>
          <div className="about-card reveal">
            <h3>Current Learning &amp; Career Interests</h3>
            <p>
              Currently deepening Rust/Tauri native packaging, PostgreSQL indexing, ONNX Runtime edge optimization, and
              WebGL shader performance engineering.
            </p>
            <p className="about-career">{identity.careerInterests}</p>
          </div>
        </div>
      </section>

      {/* GITHUB ACTIVITY */}
      <section id="github" className="block" aria-labelledby="gh-h">
        <p className="eyebrow reveal">04.2 / GitHub Activity</p>
        <h2 id="gh-h" className="reveal">Public repositories and verified releases.</h2>
        <div className="reveal">
          <GitHubFeed />
        </div>
      </section>

      {/* RECRUITMENT, RESUME & CONTACT */}
      <section id="contact" className="block contact-band" aria-labelledby="contact-h">
        <p className="eyebrow reveal">07 / Signal · Hiring Centre, Resume &amp; Contact</p>
        <h2 id="contact-h" className="reveal">Open to software engineering, full-stack, applied AI &amp; creative engineering roles.</h2>
        <p className="lede reveal">
          Recruiters and founders can review verified capabilities in two clicks via the Hiring Centre, download the one-page
          ATS PDF resume, or reach out directly.
        </p>
        <div className="hero-cta reveal">
          <MagneticLink primary href="/hire" cursor="Hire">
            Open Hiring Centre
          </MagneticLink>
          <MagneticLink href={resumeHref} download="Maurya_Kandula_Resume.pdf" cursor="PDF">
            Download Resume PDF
          </MagneticLink>
          <MagneticLink href={identity.resumePage} cursor="View">
            Interactive ATS Resume
          </MagneticLink>
          <MagneticLink href={`mailto:${identity.email}`} cursor="Email">
            {identity.email}
          </MagneticLink>
          <MagneticLink href={identity.github} target="_blank" rel="noreferrer" cursor="GitHub">
            github.com/MauryaKandula ↗
          </MagneticLink>
        </div>
      </section>
    </main>
  );
}
