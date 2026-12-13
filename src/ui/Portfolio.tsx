/* eslint-disable react-hooks/set-state-in-effect -- capability detection (WebGL, reduced motion, saved mode) is client-only and must run after hydration */
"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { identity, projects } from "@/content";
import { attachInput } from "@/engine/input";
import { onTick } from "@/engine/clock";
import { state } from "@/engine/state";
import Cursor from "./Cursor";
import MagneticLink from "./MagneticLink";
import { SplitText, useTextDistortion } from "./SplitText";

const Experience = dynamic(() => import("@/scene/Experience"), { ssr: false });

type Mode = "pending" | "immersive" | "engineer";

function hasWebGL2(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    const ok = !!gl && (!!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float"));
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch { return false; }
}

export default function Portfolio() {
  const [mode, setMode] = useState<Mode>("pending");
  const [notice, setNotice] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    state.reduced = rm; setReduced(rm);
    const q = new URLSearchParams(location.search).get("mode");
    const saved = localStorage.getItem("mz-mode");
    let m: Mode = q === "engineer" || (!q && saved === "engineer") ? "engineer" : "immersive";
    if (m === "immersive" && !hasWebGL2()) { m = "engineer"; setNotice("WebGL 2 with float render targets isn't available here, so Engineer Mode was opened instead."); }
    setMode(m);
  }, []);

  const onFail = useCallback((why: string) => { setNotice(`${why}. Switched to Engineer Mode.`); setMode("engineer"); }, []);
  const toggleMode = () => {
    const next: Mode = mode === "engineer" ? "immersive" : "engineer";
    localStorage.setItem("mz-mode", next); setNotice(null); setMode(next);
  };

  const immersive = mode === "immersive";

  // input + scroll + clock-driven smoothing
  useEffect(() => {
    if (mode === "pending") return;
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => { state.scroll.raw = self.progress; } });
    const offTick = onTick((dt) => {
      const s = state.scroll;
      s.smooth += (s.raw - s.smooth) * (1 - Math.exp(-dt * 5));
      s.velocity += ((st.getVelocity() / 1000) - s.velocity) * Math.min(1, dt * 10);
    }, 0);
    const offInput = immersive ? attachInput() : () => {};
    return () => { offTick(); offInput(); st.kill(); };
  }, [mode, immersive]);

  useTextDistortion(title, immersive && !reduced);

  // entrance choreography + scroll reveals (GSAP, same ticker as the renderer)
  useEffect(() => {
    if (!immersive || reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.5 });
      tl.from(".nav-glass", { y: -40, opacity: 0, duration: 1.1, ease: "expo.out" }, 0.3)
        .from(".name", { opacity: 0, letterSpacing: "0.6em", duration: 1.6, ease: "expo.out" }, 0.9)
        .from(".ch", { yPercent: 115, rotate: 6, duration: 1.2, ease: "expo.out", stagger: 0.03 }, 1.2)
        .from(".roles", { opacity: 0, y: 18, duration: 1, ease: "power3.out" }, 2.1)
        .from(".hero-cta .btn", { opacity: 0, y: 26, duration: 0.9, ease: "power3.out", stagger: 0.08 }, 2.3)
        .from(".hint", { opacity: 0, duration: 1 }, 2.8);
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.from(el, { y: 70, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } });
      });
    }, root);
    return () => ctx.revert();
  }, [immersive, reduced]);

  // dev-only control panel: statically eliminated from production bundles
  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !immersive) return;
    if (!new URLSearchParams(location.search).has("dev")) return;
    let dispose: (() => void) | undefined;
    import("./DevPanel").then((m) => { dispose = m.mountDevPanel(); });
    return () => dispose?.();
  }, [immersive]);

  return (
    <div ref={root} className={`site ${mode === "engineer" ? "engineer" : ""} ${reduced ? "reduced" : ""}`} data-mode={mode}>
      <a className="skip" href="#work">Skip to selected work</a>
      {immersive && <div className="stage" aria-hidden="true"><Experience onFail={onFail} /></div>}
      {immersive && <Cursor />}
      {notice && <p className="notice" role="status">{notice}</p>}

      <header className="topbar">
        <a className="mark" href="#top" aria-label="Maurya Kandula, top of page" data-cursor="Top">MK</a>
        <nav className="nav-glass" aria-label="Primary">
          <a href="#work" data-cursor="Work">Selected Work</a>
          <a href={identity.resume} data-cursor="Resume">Resume</a>
          <a href={identity.github} target="_blank" rel="noreferrer" data-cursor="GitHub">GitHub</a>
          <a href="#contact" data-cursor="Contact">Contact</a>
          <button type="button" className="mode-toggle" aria-pressed={mode === "engineer"} onClick={toggleMode} data-cursor="Switch">
            Engineer Mode <span className="pip" aria-hidden="true" />
          </button>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <h1 id="hero-title" ref={title}>
            <span className="name">{identity.name}</span>
            <span className="tagline" aria-label={identity.tagline.join(" ")}>
              {identity.tagline.map((w) => (
                <span className="tl" key={w}><SplitText text={w} /></span>
              ))}
            </span>
          </h1>
          <p className="roles">{identity.roles}</p>
          <div className="hero-cta">
            <MagneticLink primary href="#work" cursor="Explore">Selected Work</MagneticLink>
            <MagneticLink href={identity.resume} cursor="Resume">Resume</MagneticLink>
            <MagneticLink href={identity.github} target="_blank" rel="noreferrer" cursor="GitHub">GitHub</MagneticLink>
            <MagneticLink href="#contact" cursor="Contact">Contact</MagneticLink>
          </div>
          <p className="hint" aria-hidden="true">Move, drag or tap — the liquid responds.</p>
        </section>

        <section id="work" className="block" aria-labelledby="work-h">
          <p className="eyebrow reveal">01 — Selected Work</p>
          <h2 id="work-h" className="reveal">Built, shipped, published.</h2>
          <ul className="projects">
            {projects.map((p, i) => (
              <li key={p.name} className="reveal">
                <a href={p.href} target="_blank" rel="noreferrer" className="proj" data-cursor="Open">
                  <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pname">{p.name}</span>
                  <span className="pblurb">{p.blurb}</span>
                  <span className="plang">{p.lang}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="profile" className="block narrow" aria-labelledby="profile-h">
          <p className="eyebrow reveal">02 — Profile</p>
          <h2 id="profile-h" className="reveal">Systems, desktop software and applied AI.</h2>
          <p className="lede reveal">{identity.education} I build full-stack web apps, Windows desktop tools and machine-learning prototypes, and publish the code on GitHub.</p>
        </section>

        <section id="contact" className="block narrow" aria-labelledby="contact-h">
          <p className="eyebrow reveal">03 — Contact</p>
          <h2 id="contact-h" className="reveal">Let’s build something unexpected.</h2>
          <p className="lede reveal">Direct contact channels arrive with the full portfolio. Until then, GitHub is the best way to reach me.</p>
          <div className="hero-cta reveal">
            <MagneticLink primary href={identity.github} target="_blank" rel="noreferrer" cursor="GitHub">github.com/MauryaKandula</MagneticLink>
          </div>
        </section>
      </main>
      <footer className="foot"><span>© 2026 Maurya Kandula</span><span className="mono">MAURYA / ZERO · hero prototype</span></footer>
    </div>
  );
}


