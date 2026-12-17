"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { identity, chapters } from "@/data/projects";
import { onTick } from "@/engine/clock";
import { attachInput } from "@/engine/input";
import { MOTION, motionDuration } from "@/engine/motionConfig";
import { state } from "@/engine/state";
import { withBase } from "@/lib/siteConfig";
import AskMaurya from "./AskMaurya";
import Cursor from "./Cursor";
import Tools from "./Tools";
import SculptureControl from "./SculptureControl";
import { ModeProvider, usePortfolioMode } from "./ModeContext";

const Experience = dynamic(() => import("@/scene/Experience"), { ssr: false });

const NAV_ITEMS = [
  { label: "Work", href: "/#work", cursor: "Work" },
  { label: "Archive", href: "/projects", cursor: "Archive" },
  { label: "Lab", href: "/lab", cursor: "Lab" },
  { label: "Skills", href: "/#skills", cursor: "Skills" },
  { label: "Hire Me", href: "/hire", cursor: "Hire" },
  { label: "Resume", href: "/resume", cursor: "Resume" },
];

function ShellInner({ children }: { children: React.ReactNode }) {
  const { mode, immersive, reduced, notice, toggleMode, onWebGLFail } = usePortfolioMode();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const routeWrap = useRef<HTMLDivElement>(null);
  const isHome = pathname === "/";

  // Unified scroll & input wiring across routes
  useEffect(() => {
    if (!immersive || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        state.scroll.raw = self.progress;
      },
    });
    const offTick = onTick((dt) => {
      const s = state.scroll;
      s.smooth += (s.raw - s.smooth) * (1 - Math.exp(-dt * MOTION.camera.scrollLerpRate));
      s.velocity += (st.getVelocity() / 1000 - s.velocity) * Math.min(1, dt * 8);
    }, 0);
    const offInput = attachInput();
    return () => {
      offTick();
      offInput();
      st.kill();
    };
  }, [immersive, pathname, reduced]);

  // Subtle route transition on page changes in Cinematic Mode
  useEffect(() => {
    if (!immersive || reduced || !routeWrap.current) return;
    ScrollTrigger.refresh();
    if (routeWrap.current.querySelector("[data-diving]")) return;
    const tl = gsap.timeline();
    tl.fromTo(
      routeWrap.current,
      { opacity: 0.35 },
      { opacity: 1, duration: motionDuration(0.45), ease: "power2.out", clearProps: "opacity" },
      0,
    ).fromTo(
      routeWrap.current,
      { y: 16 },
      { y: 0, duration: motionDuration(MOTION.routeTransition.duration), ease: MOTION.routeTransition.ease, clearProps: "transform" },
      0,
    );
    return () => {
      tl.revert();
    };
  }, [pathname, immersive, reduced]);

  // Close mobile menu on Escape or browser navigation
  useEffect(() => {
    const close = () => setMenuOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", close);
    };
  }, []);

  // Dev-only control panel (?dev on dev server only; excluded from production builds)
  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !immersive) return;
    if (!new URLSearchParams(location.search).has("dev")) return;
    let dispose: (() => void) | undefined;
    import("./DevPanel").then((m) => {
      dispose = m.mountDevPanel();
    });
    return () => dispose?.();
  }, [immersive]);

  return (
    <div className={`site ${mode === "engineer" ? "engineer" : ""} ${reduced ? "reduced" : ""}`} data-mode={mode}>
      <a className="skip" href="#main-content">Skip to main content</a>
      {immersive && (
        <div className="stage" aria-hidden="true">
          <Experience onFail={onWebGLFail} subdued={!isHome} />
        </div>
      )}
      {immersive && !reduced && <Cursor />}
      {isHome && immersive && !reduced && <SculptureControl />}
      {notice && <p className="notice" role="status">{notice}</p>}

      <header className="topbar">
        <div className="brand-tools">
          <Link className="mark" href="/" aria-label="Maurya Kandula home" data-cursor="Home">
            MK
          </Link>
          <Tools key={mode} />
        </div>

        {/* Desktop navigation */}
        <nav className="nav-glass nav-desktop" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={pathname === item.href ? "is-current" : undefined}
              data-cursor={item.cursor}
            >
              {item.label}
            </Link>
          ))}
          <a href={identity.github} target="_blank" rel="noreferrer" data-cursor="GitHub">
            GitHub
          </a>
          <button
            type="button"
            className="mode-toggle"
            aria-pressed={mode === "engineer"}
            onClick={toggleMode}
            data-cursor="Switch"
          >
            Engineer Mode <span className="pip" aria-hidden="true" />
          </button>
        </nav>

        {/* Mobile navigation bar (zero overflow at 390px) */}
        <div className="nav-mobile-bar">
          <button
            type="button"
            className="mode-toggle mobile-pill"
            aria-pressed={mode === "engineer"}
            onClick={toggleMode}
          >
            {mode === "engineer" ? "Cinematic" : "Engineer"} <span className="pip" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav id="mobile-nav-drawer" className="mobile-drawer" aria-label="Mobile Navigation">
          <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          {isHome && <div className="mobile-chapters">
            {chapters.map(([id, label]) => <a href={"#" + id} key={id} onClick={() => setMenuOpen(false)}>{label}</a>)}
          </div>}
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          ))}
          <a href={withBase(identity.resumePdf)} download="Maurya_Kandula_Resume.pdf" onClick={() => setMenuOpen(false)}>
            Download Resume (PDF)
          </a>
          <a href={identity.github} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>
            GitHub ↗
          </a>
        </nav>
      )}

      <div id="main-content" ref={routeWrap} className="route-shell">
        {children}
      </div>

      <footer className="foot">
        <div className="foot-left">
          <span>© 2026 {identity.fullName}</span>
          <span className="mono">{identity.university} · {identity.educationPeriod}</span>
        </div>
        <div className="foot-links">
          <Link href="/legal#privacy">Privacy Policy</Link>
          <Link href="/legal#terms">Terms of Use</Link>
          <Link href="/legal#rights">Copyright &amp; Attribution</Link>
          <Link href="/legal#notices">Third-party notices</Link>
          <Link href="/projects">Archive</Link>
          <Link href="/lab">Engineering Lab</Link>
          <Link href="/hire">Hiring Centre</Link>
          <Link href="/resume">Resume</Link>
          <a href={`mailto:${identity.email}`}>{identity.email}</a>
          <a href={identity.github} target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </footer>
      <AskMaurya />
    </div>
  );
}

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <ModeProvider>
      <ShellInner>{children}</ShellInner>
    </ModeProvider>
  );
}
