"use client";
import { useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { listen, signal, state } from "@/engine/state";
import { MOTION, motionDuration } from "@/engine/motionConfig";
import { params } from "@/engine/params";
import { usePortfolioMode } from "./ModeContext";

export function useDescent(root: RefObject<HTMLElement | null>, enabled: boolean) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!enabled || !el) return;
    const key = MOTION.entrance.sessionKey;
    let seen = false;
    try { seen = sessionStorage.getItem(key) === "1"; } catch {}
    let tl: gsap.core.Timeline | undefined;
    let skipping = false;
    const finish = () => {
      el.removeAttribute("data-diving");
      el.removeAttribute("data-emerging");
      state.intro = state.form = 1;
      if (el.querySelector(".entry")?.contains(document.activeElement)) {
        el.querySelector<HTMLElement>("#hero-title")?.focus({ preventScroll: true });
      }
    };
    const context = gsap.context(() => {}, el);
    const play = () => {
      if (el.dataset.diving) return;
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
      el.setAttribute("data-diving", "true");
      skipping = false;
      try { sessionStorage.setItem(key, "1"); } catch {}
      state.intro = state.form = 0;
      if (tl) { tl.restart(); return; }
      context.add(() => {
        const time = motionDuration(params.animation.descent);
        tl = gsap.timeline({ onComplete: finish });
        tl.fromTo(state, { intro: 0 }, { intro: 1, duration: time, ease: "none" }, 0)
          .fromTo(state, { form: 0 }, { form: 1, duration: time * 0.36, ease: "power2.inOut" }, time * 0.245)
          .call(() => { if (!skipping) signal("assembly"); }, [], time * 0.5)
          .call(() => {
            if (!skipping) el.setAttribute("data-emerging", "true");
          }, [], time * 0.64)
          .fromTo(".hero-content, .inspection", { autoAlpha: 0 }, { autoAlpha: 1, duration: time * 0.14 }, time * 0.62)
          .fromTo(".name", { opacity: 0, letterSpacing: "0.42em" },
            { opacity: 1, letterSpacing: "0.26em", duration: time * 0.22 }, time * 0.62)
          .fromTo(".tl", { y: 30, clipPath: "inset(0 0 100% 0)" },
            { y: 0, clipPath: "inset(0 0 0% 0)", duration: time * 0.27, stagger: time * 0.03,
              ease: MOTION.heroTypography.ease, clearProps: "clipPath,transform" }, time * 0.66)
          .fromTo(".roles, .hero-intro, .hero-cta, .hero-subbar", { y: 12, opacity: 0 },
            { y: 0, opacity: 1, stagger: time * 0.025, duration: time * 0.16, clearProps: "opacity,transform" }, time * 0.76);
      });
    };
    const skip = () => {
      if (!el.dataset.diving) return;
      skipping = true;
      tl?.progress(1);
    };
    const action = listen(action => {
      if (action === "replay") play();
      if (action === "skip") skip();
    });
    const onScroll = () => { if (window.scrollY > 24) skip(); };
    const keyDown = (e: KeyboardEvent) => { if (e.key === "Escape") skip(); };
    window.addEventListener("keydown", keyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!seen && !location.hash && window.scrollY < 24) play();
    return () => {
      action();
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("scroll", onScroll);
      context.revert();
      finish();
      state.inspect = 0;
    };
  }, [root, enabled]);
}

export function Encounter() {
  const { immersive, reduced } = usePortfolioMode();
  const slider = useRef<HTMLInputElement>(null);
  const restore = () => {
    state.inspect = 0;
    if (slider.current) slider.current.value = "0";
  };
  if (!immersive || reduced) return null;
  return <>
    <div className="entry">
      <p>MAURYA / ZERO <span>ABYSS</span></p>
      <div>
        <button className="entry-sound" type="button" onClick={() => signal("enable")}>Enter with sound</button>
        <button type="button" className="skip-intro-btn" onClick={() => signal("skip")}>Skip intro</button>
      </div>
      <button className="silent" type="button" onClick={() => { signal("silence"); signal("skip"); }}>Enter silently</button>
    </div>
    <label className="inspection">
      <span>MK / Rotate</span>
      <input aria-label="Rotate MK sculpture" type="range" min="-100" max="100" defaultValue="0" ref={slider}
        onInput={e => { state.inspect = e.currentTarget.valueAsNumber / 100; }}
        onPointerUp={restore} onPointerCancel={restore} onBlur={restore}
        onKeyDown={e => { if (e.key === "Escape") restore(); }} />
    </label>
  </>;
}
