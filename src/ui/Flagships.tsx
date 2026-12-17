"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { projects } from "@/data/projects";
import { signal } from "@/engine/state";
import MagneticLink from "./MagneticLink";
import ProjectPreview from "./previews/ProjectPreview";

const SLUG_ORDER = ["xero", "cyber-notes", "toolforge", "deepguard", "ryft-io", "angel-x"];
const slides = SLUG_ORDER.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);

export default function Flagships() {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, left: 0, time: 0, speed: 0 });
  const [index, setIndex] = useState(0);

  const slideMetrics = (el: HTMLDivElement) => {
    const items = Array.from(el.children) as HTMLElement[];
    const step = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : el.clientWidth;
    return { items, step: Math.max(1, step) };
  };

  const go = (i: number) => {
    const el = rail.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(slides.length - 1, i));
    if (clamped !== index) signal("slide");
    const { items } = slideMetrics(el);
    const left = items[clamped]?.offsetLeft ?? clamped * el.clientWidth;
    el.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches || el.closest(".engineer") ? "instant" : "smooth",
    });
  };

  const release = (now: number) => {
    const el = rail.current;
    if (!el || !el.dataset.drag) return;
    delete el.dataset.drag;
    const d = drag.current;
    const { step } = slideMetrics(el);
    const coast = now - d.time < 110 ? d.speed * 180 : 0;
    go(Math.round((el.scrollLeft + Math.max(-step / 2, Math.min(step / 2, coast))) / step));
  };

  return (
    <div className="flagships" aria-label="Horizontal project exhibition">
      <div className="flag-nav">
        <span className="mono" aria-live="polite">
          EXHIBITION · {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
        </span>
        <div className="flag-progress" aria-hidden="true">
          <span style={{ width: `${((index + 1) / slides.length) * 100}%` }} />
        </div>
        <div className="flag-dots" role="tablist" aria-label="Select flagship project">
          {slides.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${p.name}`}
              className={`flag-dot${i === index ? " is-on" : ""}`}
              onClick={() => go(i)}
            >
              <span className="mono">{String(i + 1).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
        <div className="flag-arrows">
          <button type="button" disabled={!index} aria-label="Previous flagship" onClick={() => go(index - 1)}>←</button>
          <button type="button" disabled={index === slides.length - 1} aria-label="Next flagship" onClick={() => go(index + 1)}>→</button>
        </div>
      </div>

      <div
        className="flag-rail"
        tabIndex={0}
        ref={rail}
        role="group"
        aria-label="Explore projects with left and right arrows or drag"
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          go(index + (e.key === "ArrowRight" ? 1 : -1));
        }}
        onScroll={(e) => {
          const el = e.currentTarget;
          const { step } = slideMetrics(el);
          const next = Math.round(el.scrollLeft / step);
          if (next !== index && next >= 0 && next < slides.length) setIndex(next);
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button || (e.target as Element).closest("a,button,input,canvas,summary")) return;
          const el = e.currentTarget;
          el.setPointerCapture(e.pointerId);
          el.dataset.drag = "1";
          drag.current = { x: e.clientX, left: el.scrollLeft, time: e.timeStamp, speed: 0 };
        }}
        onPointerMove={(e) => {
          const el = e.currentTarget;
          if (!el.dataset.drag) return;
          const d = drag.current, now = e.timeStamp, before = el.scrollLeft;
          el.scrollLeft = d.left + d.x - e.clientX;
          d.speed = (el.scrollLeft - before) / Math.max(8, now - d.time);
          d.time = now;
        }}
        onLostPointerCapture={(e) => release(e.timeStamp)}
        onPointerCancel={(e) => release(e.timeStamp)}
      >
        {slides.map((p, idx) => (
          <article key={p.slug} data-slug={p.slug} className="flag-slide">
            <div className="flag-slide-copy">
              <div className="exhibit-meta">
                <span className="idx mono">{String(idx + 1).padStart(2, "0")}</span>
                <span className="status-pill">{p.status}</span>
                <span className="mono muted-tag">{p.categories.join(" · ")}</span>
              </div>
              <h3>{p.name}</h3>
              <strong className="flag-sub">{p.subtitle}</strong>
              <p className="exhibit-summary">{p.summary}</p>
              {p.metricsSummary && <p className="exhibit-metric mono">{p.metricsSummary}</p>}
              <p className="exhibit-limit">{p.limitationNote}</p>
              {p.slug === "angel-x" && (
                <p className="exhibit-limit">Productivity use only. Ask everyone involved before capturing audio or transcripts.</p>
              )}
              <div className="stack-row">
                {p.stack.map((tech) => (
                  <span key={tech} className="stack-chip">{tech}</span>
                ))}
              </div>
              <div className="exhibit-actions">
                {p.hasCaseStudy && (
                  <MagneticLink primary href={`/work/${p.slug}`} cursor="Read">
                    Case Study ↗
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
                  <Link className="btn" href={p.liveUrl} target="_blank" rel="noreferrer">
                    Live Site ↗
                  </Link>
                )}
              </div>
            </div>

            <div className="flag-slide-preview">
              <div className="instrument">
                <span>Interactive preview</span>
                <span>{p.name} / {String(idx + 1).padStart(2, "0")}</span>
              </div>
              {Math.abs(idx - index) <= 1 ? (
                <ProjectPreview kind={p.previewKind} />
              ) : (
                <div className="pv-shell pv-dormant mono">Swipe or select {p.name} to activate preview</div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
