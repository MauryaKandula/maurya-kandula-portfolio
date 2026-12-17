"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { osPlan, projects, xeroOS } from "@/data/projects";

const slides = [xeroOS, ...projects.filter(p => ["xero", "cyber-notes"].includes(p.slug))];

export default function Flagships() {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, left: 0, time: 0, speed: 0 });
  const [index, setIndex] = useState(0);
  const go = (i: number) => {
    const el = rail.current!;
    el.scrollTo({ left: Math.max(0, Math.min(slides.length - 1, i)) * el.clientWidth,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches || el.closest(".engineer") ? "instant" : "smooth" });
  };
  const release = () => {
    const el = rail.current!;
    if (!el.dataset.drag) return;
    delete el.dataset.drag;
    const d = drag.current;
    const coast = performance.now() - d.time < 100 ? d.speed * 180 : 0;
    go(Math.round((el.scrollLeft + Math.max(-el.clientWidth/2, Math.min(el.clientWidth/2, coast))) / el.clientWidth));
  };
  return <section id="xero-os" className="flagships" aria-label="Flagship projects">
    <div className="flag-nav">
      <span className="mono" aria-live="polite">FLAGSHIPS · 0{index + 1} / 0{slides.length}</span>
      <button disabled={!index} aria-label="Previous flagship" onClick={() => go(index - 1)}>←</button>
      <button disabled={index === slides.length - 1} aria-label="Next flagship" onClick={() => go(index + 1)}>→</button>
    </div>
    <div className="flag-rail" tabIndex={0} ref={rail} role="group" aria-label="Explore projects with left and right arrows"
      onKeyDown={e => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault(); go(index + (e.key === "ArrowRight" ? 1 : -1));
      }}
      onScroll={e => {
        const next = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
        if (next !== index) setIndex(next);
      }}
      onPointerDown={e => {
        if (e.pointerType !== "mouse" || e.button || (e.target as Element).closest("a,button")) return;
        const el = e.currentTarget;
        el.setPointerCapture(e.pointerId);
        el.dataset.drag = "1";
        drag.current = { x: e.clientX, left: el.scrollLeft, time: performance.now(), speed: 0 };
      }}
      onPointerMove={e => {
        const el = e.currentTarget;
        if (!el.dataset.drag) return;
        const d = drag.current, now = performance.now(), before = el.scrollLeft;
        el.scrollLeft = d.left + d.x - e.clientX;
        d.speed = (el.scrollLeft - before) / Math.max(8, now - d.time); d.time = now;
      }} onLostPointerCapture={release} onPointerCancel={release}>
      {slides.map(p => <article key={p.slug}>
        <span className="eyebrow">{p.status}</span>
        <h3>{p.name}</h3><strong>{p.subtitle}</strong>
        <p>{p.summary}</p>
        {p === xeroOS ? <>
          <h4>Planned architecture &amp; capabilities</h4>
          <div className="os-plan">{osPlan.map(([name, detail]) => <div key={name}><b>{name}</b><p>{detail}</p></div>)}</div>
          <small>{p.limitationNote}</small>
        </> : <><p>{p.metricsSummary}</p><Link className="btn" href={"/work/" + p.slug}>Explore {p.name} ↗</Link></>}
      </article>)}
    </div>
  </section>;
}
