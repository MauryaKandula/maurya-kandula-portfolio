"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { coreStrengths, identity, projects, milestones } from "@/content";
import { MOTION, motionDuration } from "@/engine/motionConfig";
import { withBase } from "@/lib/siteConfig";
import { state } from "@/engine/state";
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
  const intro = useRef<gsap.core.Timeline | null>(null);
  const [introPlaying, setIntroPlaying] = useState(false);

  useTextDistortion(title, immersive && !reduced);

  useEffect(() => {
    if (!immersive || reduced) return;
    let done = false;
    try {
      done = sessionStorage.getItem(MOTION.entrance.sessionKey) === "1";
    } catch {
      done = false;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (!done) {
        setIntroPlaying(true);
        const tl = gsap.timeline({
          delay: MOTION.entrance.delay,
          onComplete: () => {
            setIntroPlaying(false);
            try {
              sessionStorage.setItem(MOTION.entrance.sessionKey, "1");
            } catch {}
          },
        });
        intro.current = tl;
        tl.from(".name", { opacity: 0, letterSpacing: "0.42em", duration: motionDuration(1.3), ease: MOTION.heroTypography.ease }, 0.25)
          .from(".tl", { y: 28, clipPath: "inset(0 0 100% 0)", clearProps: "clipPath,transform,opacity", opacity: 0, duration: motionDuration(MOTION.heroTypography.duration), ease: MOTION.heroTypography.ease, stagger: MOTION.heroTypography.stagger }, 0.45)
          .from(".roles", { opacity: 0, y: 16, duration: motionDuration(0.95), ease: "power3.out" }, 0.95)
          .from(".hero-intro", { opacity: 0, y: 16, duration: motionDuration(0.95), ease: "power3.out" }, 1.08)
          .from(".hero-cta .btn", { opacity: 0, y: 20, duration: motionDuration(0.85), ease: "power3.out", stagger: 0.08 }, 1.2)
          .from(".hint", { opacity: 0, duration: motionDuration(0.8) }, 1.5);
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

  const handleSkipIntro = () => {
    gsap.killTweensOf(state, "intro,form");
    state.intro = state.form = 1;
    intro.current?.progress(1);
    setIntroPlaying(false);
  };

  const featured = projects.filter((p) => p.featured);
  const resumeHref = withBase(identity.resumePdf);

  return (
    <main ref={root} className="home-main">
      {/* HERO */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-content">
            <h1 id="hero-title" ref={title}>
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
                <p className="hint" aria-hidden="true">Move or tap to stir the fluid · Scroll to rotate MK</p>
                {introPlaying && !reduced && (
                  <button type="button" className="skip-intro-btn" onClick={handleSkipIntro}>
                    Skip intro
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CORE STRENGTHS */}
      <section className="block strengths-band" aria-labelledby="strengths-h">
        <p className="eyebrow reveal">00 — Engineering Focus</p>
        <h2 id="strengths-h" className="reveal">Built from first principles across stack, desktop, and AI.</h2>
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
            <p className="eyebrow">01 — Selected Work</p>
            <h2 id="work-h">Verified engineering projects.</h2>
          </div>
          <MagneticLink href="/projects" cursor="All">Browse All {projects.length} Projects →</MagneticLink>
        </div>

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
        <p className="eyebrow reveal">02 — Interactive Technical Skills Network</p>
        <h2 id="skills-h" className="reveal">Select any technology to inspect real repository proof.</h2>
        <div className="reveal">
          <SkillsNetwork />
        </div>
      </section>

      {/* ENGINEERING LAB TEASER */}
      <section id="lab-preview" className="block" aria-labelledby="lab-h">
        <div className="section-head-row reveal">
          <div>
            <p className="eyebrow">03 — Engineering Lab</p>
            <h2 id="lab-h">Interactive technical demonstrations.</h2>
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

      {/* COMPLETE PROFESSIONAL IDENTITY / ABOUT */}
      <section id="about" className="block about-band" aria-labelledby="about-h">
        <p className="eyebrow reveal">04 — About &amp; Background</p>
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
        <p className="eyebrow reveal">05 — GitHub Activity</p>
        <h2 id="gh-h" className="reveal">Public repositories and verified releases.</h2>
        <div className="reveal">
          <GitHubFeed />
        </div>
      </section>

      {/* RECRUITMENT, RESUME & CONTACT */}
      <section id="contact" className="block contact-band" aria-labelledby="contact-h">
        <p className="eyebrow reveal">06 — Hiring Centre, Resume &amp; Contact</p>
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
