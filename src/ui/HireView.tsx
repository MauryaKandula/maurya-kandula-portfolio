"use client";
import { useState } from "react";
import Link from "next/link";
import { identity, projects } from "@/content";
import { SITE_URL, withBase } from "@/lib/siteConfig";
import MagneticLink from "./MagneticLink";

const WHY_HIRE = [
  {
    title: "Ships End-to-End Working Software",
    evidence:
      "Published downloadable Windows/Linux releases (CyberNotes v2.1.0, Angel X v1.0.0), a live production web storefront (ChocoTreat), and 13 public non-fork repositories.",
  },
  {
    title: "Honest Engineering & Empirical Verification",
    evidence:
      "Separates working features from previews and pilots (70% DeepGuard face-crop pilot accuracy on n=50; 97.11% UCI writer-separated digit accuracy; explicit ToolForge checkout preview boundary).",
  },
  {
    title: "Full-Stack + Native Desktop + Applied AI Range",
    evidence:
      "Comfortable moving from React 19 / Express / Colyseus WebSockets and GLSL shaders down to PyQt6 compositor hooks, Electron whisper.cpp sidecars, and scikit-learn evaluation pipelines.",
  },
  {
    title: "Performance, UX & Testing Discipline",
    evidence:
      "Builds automated tests (Playwright E2E, Vitest per-module suites, pytest) and adaptive performance scaling targeting smooth 60 FPS on desktop while remaining usable on modest laptops and phones.",
  },
];

const PREFERRED_ROLES = [
  "Software Engineering Intern / Entry-Level SWE",
  "Full-Stack Developer (TypeScript / React / Node.js / Python)",
  "Applied AI & Computer Vision Engineer (Intern / Junior)",
  "Creative Frontend / WebGL & Interactive Systems Engineer",
];

export default function HireView() {
  const [copied, setCopied] = useState(false);
  const flagship = projects.filter((p) => p.hasCaseStudy).slice(0, 6);
  const card = ["BEGIN:VCARD", "VERSION:3.0", "N:Kandula;Paul Saketh Maurya;;;",
    "FN:" + identity.fullName, "EMAIL;TYPE=INTERNET:" + identity.email, "URL:" + SITE_URL + "/",
    "END:VCARD", ""].join("\r\n");
  const resumeHref = withBase(identity.resumePdf);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="page-main">
      <header className="page-hero">
        <p className="eyebrow">Recruitment & Hiring Centre · Fast Recruiter Evaluation</p>
        <h1>Evaluate Maurya Kandula in under two minutes.</h1>
        <p className="lede">
          {identity.fullName} — {identity.degree} undergraduate at {identity.university} ({identity.educationPeriod}).
          Open to internships, entry-level software engineering roles, startup collaborations, and hackathons.
        </p>

        <div className="hero-cta">
          <MagneticLink primary href={`mailto:${identity.email}?subject=Engineering%20Opportunity%20%E2%80%94%20Maurya%20Kandula`} cursor="Email">
            Hire Me / Email Directly
          </MagneticLink>
          <MagneticLink href={resumeHref} download="Maurya_Kandula_Resume.pdf" cursor="PDF">
            Download ATS Resume (PDF)
          </MagneticLink>
          <MagneticLink href="/resume" cursor="Resume">
            View 1-Page Web Resume
          </MagneticLink>
          <button type="button" className="btn" onClick={copyEmail}>
            {copied ? "Email Copied ✓" : `Copy ${identity.email}`}
          </button>
        </div>
      </header>

      {/* Availability & Quick Links */}
      <section id="card" className="contact-card" aria-label="Contact card">
        <div><span className="eyebrow">Contact card</span><h2>{identity.fullName}</h2>
          <a href={`mailto:${identity.email}`}>{identity.email}</a></div>
        <a className="btn" download="Maurya-Kandula.vcf" href={"data:text/vcard;charset=utf-8," + encodeURIComponent(card)}>Save contact ↓</a>
      </section>

      <section className="case-two-col" aria-label="Availability and preferred roles">
        <div className="case-panel">
          <h2>Availability & Preferred Roles</h2>
          <p className="lede">
            Available immediately for remote or on-site software engineering internships, applied AI projects, and early-career engineering teams.
          </p>
          <ul className="case-list">
            {PREFERRED_ROLES.map((role) => (
              <li key={role}>{role}</li>
            ))}
          </ul>
        </div>
        <div className="case-panel">
          <h2>Verified Profiles & Quick Navigation</h2>
          <ul className="case-kv-list">
            <li>
              <strong>GitHub (13 Public Repositories)</strong>
              <span>
                <a href={identity.github} target="_blank" rel="noreferrer" className="pv-link">
                  github.com/MauryaKandula ↗
                </a>
              </span>
            </li>
            <li>
              <strong>Direct Email</strong>
              <span>
                <a href={`mailto:${identity.email}`} className="pv-link">
                  {identity.email}
                </a>
              </span>
            </li>
            <li>
              <strong>LinkedIn</strong>
              <span>Request the profile link by email.</span>
            </li>
            <li>
              <strong>Quick Portfolio Jumps</strong>
              <span className="hire-inline-links">
                <Link href="/#skills">Technical Skills</Link> · <Link href="/projects">Complete Archive</Link> ·{" "}
                <Link href="/lab">Engineering Lab</Link>
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Why Hire Me */}
      <section className="case-section" aria-labelledby="why-hire-h">
        <h2 id="why-hire-h">Evidence-Based Summary: Why Hire Me</h2>
        <div className="strengths-grid">
          {WHY_HIRE.map((item) => (
            <article key={item.title} className="strength-card">
              <h3>{item.title}</h3>
              <p>{item.evidence}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Direct Flagship Case Studies */}
      <section className="case-section" aria-labelledby="hire-cases-h">
        <div className="section-head-row">
          <h2 id="hire-cases-h">Flagship Engineering Case Studies</h2>
          <Link href="/projects" className="btn">All {projects.length} Public Projects →</Link>
        </div>
        <div className="gh-grid">
          {flagship.map((p) => (
            <Link key={p.slug} href={`/work/${p.slug}`} className="gh-card" data-cursor="Case Study">
              <div className="gh-card-top">
                <strong>{p.name}</strong>
                <span className="mono">{p.status}</span>
              </div>
              <p>{p.subtitle}</p>
              <div className="gh-card-meta mono">
                <span>{p.stack.slice(0, 3).join(" · ")}</span>
                <span className="gh-pill">Read →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
