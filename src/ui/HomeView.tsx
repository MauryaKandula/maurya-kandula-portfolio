"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { coreStrengths, identity, projects, milestones, journeys } from "@/data/projects";
import { MOTION, motionDuration } from "@/engine/motionConfig";
import { withBase } from "@/lib/siteConfig";
import { onTick } from "@/engine/clock";
import { state } from "@/engine/state";
import { attachOceanPath } from "@/engine/oceanPath";
import { Encounter, useDescent } from "./Descent";
import Chapters from "./Chapters";
import CoreDna from "./CoreDna";
import Flagships from "./Flagships";
import Frontier from "./Frontier";
import GitHubFeed from "./GitHubFeed";
import MagneticLink from "./MagneticLink";
import { usePortfolioMode } from "./ModeContext";
import MoreToCome from "./MoreToCome";
import SkillsNetwork from "./SkillsNetwork";
import { SplitText, useTextDistortion } from "./SplitText";
import XeroOsStage from "./XeroOsStage";

const LAB_HIGHLIGHTS = [
  { title: "Fluid Advection & Curl", detail: "Interactive 2D Navier-Stokes curl-field canvas tied to pointer sweeps.", slug: "fluid" },
  { title: "SHA-256 File Grouping", detail: "Web Crypto byte-size pre-filtering & hashing pipeline from DuplicateCleaner.", slug: "sha256" },
  { title: "Facial Landmarks (EAR/MAR)", detail: "Real-time drowsiness geometry thresholds from Drive Safe AI.", slug: "landmarks" },
  { title: "ML Benchmarks & PCA", detail: "Interactive UCI Digit leaderboard & K-Means/GMM k=2..8 sweep.", slug: "ml" },
];

const SECONDARY_SLUGS = ["drive-safe-ai", "chocotreat", "duplicate-cleaner", "digit-recognition"];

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
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.from(el, {
          y: MOTION.projectReveal.y,
          opacity: 0,
          duration: motionDuration(MOTION.projectReveal.duration),
          ease: MOTION.projectReveal.ease,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
      if (window.innerWidth > 960) {
        gsap.utils.toArray<HTMLElement>(".xero-tracer, .flagships, .console-glass, .more-card").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 18 },
            { y: -12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.1 } },
          );
        });
      }
    }, root);
    let px = 0, py = 0;
    const offParallax = onTick((dt) => {
      const el = root.current;
      if (!el) return;
      const tx = (state.pointer.x - 0.5) * 2;
      const ty = (state.pointer.y - 0.5) * 2;
      const k = 1 - Math.exp(-dt * 5.5);
      px += (tx - px) * k;
      py += (ty - py) * k;
      el.style.setProperty("--px", px.toFixed(4));
      el.style.setProperty("--py", py.toFixed(4));
      document.documentElement.style.setProperty("--ocean-depth", state.scroll.smooth.toFixed(4));
    }, 50);
    return () => {
      offParallax();
      document.documentElement.style.removeProperty("--ocean-depth");
      ctx.revert();
    };
  }, [immersive, reduced]);

  useEffect(() => immersive && !reduced ? attachOceanPath() : undefined, [immersive, reduced]);

  const secondaryBuilds = SECONDARY_SLUGS.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);
  const resumeHref = withBase(identity.resumePdf);

  return (
    <main ref={root} className="home-main">
      {immersive && !reduced && <div className="abyss-veil" aria-hidden="true" />}
      <Chapters />

      {/* 01 / SURFACE */}
      <section id="surface" className="hero" aria-labelledby="hero-title">
        <Encounter />
        <div className="hero-inner">
          <div className="hero-content">
            <h1 tabIndex={-1} id="hero-title" ref={title}>
              <span className="name">{identity.name}</span>
              <span className="tagline" aria-label={identity.tagline.join(" ")}>
                {identity.tagline.map((w, idx) => (
                  <span key={w}>
                    {idx > 0 ? " " : null}
                    <span className={idx === 1 ? "tl is-outline" : "tl"}>
                      <SplitText text={w} />
                    </span>
                  </span>
                ))}
              </span>
            </h1>
            <p className="roles">{identity.roles} — {identity.university}</p>
            <p className="hero-intro">{identity.intro}</p>
            <div className="hero-cta">
              <MagneticLink primary href="#xero-os" cursor="Explore">Explore Work</MagneticLink>
              <MagneticLink href={resumeHref} download="Maurya_Kandula_Resume.pdf" cursor="PDF">Download Résumé</MagneticLink>
              <Link href="/hire" className="hero-inline-link" data-cursor="Hire">Hiring Centre ↗</Link>
              <a href={identity.github} target="_blank" rel="noreferrer" className="hero-inline-link" data-cursor="GitHub">GitHub ↗</a>
            </div>
            {immersive && (
              <div className="hero-subbar">
                <p className="hint" aria-hidden="true">Hold MK to rotate · Scroll to dissolve into the ocean</p>
                <a href="#descent" className="scroll-cue mono" aria-label="Scroll to descend">
                  <span>DESCEND</span>
                  <i aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CHAPTER II — DESCENT */}
      <section id="descent" className="block ocean-descent" aria-labelledby="descent-h">
        <div>
          <p className="eyebrow">CHAPTER II — DESCENT · ENGINEERING PHILOSOPHY</p>
          <h2 id="descent-h">Into the current.<br />Every system leaves a trace.</h2>
          <p className="lede">
            Scroll carries the titanium insignia into the ocean. Beneath the surface: planned OS intelligence, shipped desktop software, and verifiable ML benchmarks.
          </p>
        </div>
      </section>

      {/* CHAPTER III — INTELLIGENCE (XERO OS) */}
      <XeroOsStage />

      {/* CHAPTER IV — SYSTEMS */}
      <section id="work" className="block" aria-labelledby="work-h">
        <div className="section-head-row reveal">
          <div>
            <p className="eyebrow">CHAPTER IV — SYSTEMS · SELECTED WORK</p>
            <h2 id="work-h">Interactive project exhibition.</h2>
          </div>
          <MagneticLink href="/projects" cursor="All">Browse All {projects.length} Projects →</MagneticLink>
        </div>

        <Flagships />

        <div className="secondary-strip reveal" aria-label="Additional shipped and research builds">
          <div className="secondary-head">
            <span className="mono">ADDITIONAL SHIPPED &amp; RESEARCH BUILDS</span>
            <Link href="/projects" className="mono">Full Archive ({projects.length}) →</Link>
          </div>
          <div className="secondary-grid">
            {secondaryBuilds.map((p) => (
              <article key={p.slug} className="secondary-item">
                <div className="secondary-top">
                  <span className="status-pill">{p.status}</span>
                  <span className="mono muted-tag">{p.categories[0]}</span>
                </div>
                <h3>{p.name}</h3>
                <p>{p.subtitle}</p>
                {p.metricsSummary && <p className="secondary-metric mono">{p.metricsSummary}</p>}
                <div className="secondary-links">
                  {p.hasCaseStudy && <Link href={`/work/${p.slug}`} data-cursor="Read">Case Study ↗</Link>}
                  {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noreferrer" data-cursor="GitHub">GitHub ↗</a>}
                  {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" data-cursor="Live">Live ↗</a>}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="reveal">
          <MoreToCome />
        </div>
      </section>

      {/* CHAPTER IV.1 — SYSTEMS · MAURYA'S CORE & INTERACTIVE SKILLS */}
      <section id="current" className="block strengths-band" aria-labelledby="strengths-h">
        <div className="reveal">
          <p className="eyebrow">CHAPTER IV.1 — SYSTEMS · MAURYA&apos;S CORE</p>
          <h2 id="strengths-h">From desktop tools to real-time AI.</h2>
          <p className="lede">
            I care about the moments when a connection drops, a file changes, or a model gets it wrong. That is where I start designing the fallback.
          </p>
          <nav className="journeys" aria-label="Choose a path">
            {journeys.map(([name, href]) => <Link key={name} href={href}>{name} ↗</Link>)}
          </nav>
          <CoreDna />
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

      <section id="skills" className="block" aria-labelledby="skills-h">
        <p className="eyebrow reveal">CHAPTER IV.2 — SYSTEMS · TECHNICAL EVIDENCE</p>
        <h2 id="skills-h" className="reveal">Select any technology to inspect real repository proof.</h2>
        <div className="reveal">
          <SkillsNetwork />
        </div>
      </section>

      {/* CHAPTER V — THE LAB */}
      <section id="lab-preview" className="block" aria-labelledby="lab-h">
        <div className="section-head-row reveal">
          <div>
            <p className="eyebrow">CHAPTER V — THE LAB · INTERACTIVE EXPERIMENTS</p>
            <h2 id="lab-h">Run the experiments.</h2>
          </div>
          <MagneticLink primary href="/lab" cursor="Open Lab">Open Full Lab (8 Modules) →</MagneticLink>
        </div>
        <div className="lab-teaser-grid">
          {LAB_HIGHLIGHTS.map((item, idx) => (
            <Link key={item.slug} href={`/lab#${item.slug}`} className="strength-card reveal" data-cursor="Simulate">
              <span className="mono lab-idx">0{idx + 1} / SIM</span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </Link>
          ))}
        </div>
      </section>

      <Frontier />

      {/* CHAPTER VI.1 — BEYOND · ABOUT & GITHUB */}
      <section id="about" className="block about-band" aria-labelledby="about-h">
        <p className="eyebrow reveal">CHAPTER VI.1 — BEYOND · BACKGROUND &amp; MILESTONES</p>
        <h2 id="about-h" className="reveal">{identity.fullName}</h2>
        <ol className="milestones reveal" aria-label="Education and releases in UTC">
          {milestones.map((item) => (
            <li key={item.title}>
              <Link href={item.href}>
                <span className="mono">{item.date}</span>
                <strong>{item.title} ↗</strong>
                <span>{item.detail}</span>
              </Link>
            </li>
          ))}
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

      <section id="github" className="block" aria-labelledby="gh-h">
        <p className="eyebrow reveal">CHAPTER VI.2 — BEYOND · PUBLIC REPOSITORIES</p>
        <h2 id="gh-h" className="reveal">Public repositories and verified releases.</h2>
        <div className="reveal">
          <GitHubFeed />
        </div>
      </section>

      {/* CHAPTER VII — THE CORE */}
      <section id="contact" data-zone="hadal" className="block contact-band" aria-labelledby="contact-h">
        <p className="eyebrow reveal">CHAPTER VII — THE CORE · HADAL SIGNAL &amp; CONTACT</p>
        <h2 id="contact-h" className="reveal">Open to software engineering, full-stack, applied AI &amp; creative engineering roles.</h2>
        <p className="lede reveal">
          At the bottom of the trench, the submerged intelligence core settles into signal clarity. Recruiters and founders can evaluate verified work in two clicks via the Hiring Centre, download the one-page ATS PDF resume, or reach out directly.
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
          <a href="#surface" className="hero-inline-link" data-cursor="Home">
            Back to surface ↑
          </a>
        </div>
      </section>
    </main>
  );
}
