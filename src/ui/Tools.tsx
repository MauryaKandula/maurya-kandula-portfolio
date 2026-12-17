"use client";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { signal as emit, listen } from "@/engine/state";
import Terminal from "./Terminal";
import { projects } from "@/data/projects";
import { params } from "@/engine/params";
import { createSound, type Mix } from "@/engine/sound";
import { onTick } from "@/engine/clock";
import { usePortfolioMode } from "./ModeContext";

const routes = [
  ["Future Systems", "/#frontier"], ["Selected work", "/#work"], ["Project archive", "/projects"], ["Skills", "/#skills"],
  ["Engineering Lab", "/lab"], ["Hiring Centre", "/hire"], ["Resume", "/resume"],
  ["Contact", "/#contact"], ["Save contact card", "/hire#card"], ["Background", "/#about"], ["Home", "/"],
  ...projects.map(p => [p.name, p.hasCaseStudy ? "/work/" + p.slug : "/projects?show=" + p.slug + "#" + p.slug, p.stack.join(" ")]),
];

function Commands({ close }: { close: () => void }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const term = query.trim().toLowerCase().replace(/^>\s*/, "").replace(/^(?:open|go|cd)\s+/, "");
  const matches = routes.filter(([label, href, tags]) =>
    [label, href.split("?")[0], tags].join(" ").toLowerCase().includes(term));
  const list = useRef<HTMLDivElement>(null);
  return <>
    <input type="search" aria-label="Find a page, project or technology" placeholder="Find a page, project or technology"
      value={query} onChange={e => { setQuery(e.target.value); setIndex(0); if (list.current) list.current.scrollTop = 0; }}
      onKeyDown={e => {
        if (!matches.length || e.nativeEvent.isComposing) return;
        if (e.key === "Enter") { (list.current?.children[index] as HTMLElement)?.click(); return; }
        if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
        e.preventDefault();
        const next = (index + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length;
        setIndex(next);
        list.current?.children[next]?.scrollIntoView({ block: "nearest" });
      }} />
    <div className="commands" ref={list}>
      {matches.map(([name, href, tags], i) =>
        <Link key={href} href={href} prefetch={false} data-active={index === i} onFocus={() => setIndex(i)}
          onClick={close}>{name}<small>{tags ? "Project" : "Page"} ↗</small></Link>)}
      {!matches.length && <p role="status">No matches. Try a project name or skill.</p>}
    </div>
    <small aria-live="polite">{matches[index]?.[0]} · ↑ ↓ to select · Enter to open</small>
  </>;
}

function readMix(): Mix {
  const mix = { ...params.sound };
  try {
    const saved = JSON.parse(localStorage.getItem("mz-mix") || "{}");
    for (const key of ["music", "effects"] as const) {
      if (typeof saved[key] === "boolean") mix[key] = saved[key];
      const level = saved[key + "Level"];
      if (Number.isFinite(level)) mix[`${key}Level`] = Math.max(0, Math.min(100, level));
    }
  } catch {}
  return mix;
}

export default function Tools() {
  const home = usePathname() === "/";
  const { immersive, reduced } = usePortfolioMode();
  const [view, setView] = useState<"Commands" | "Sound" | "Terminal" | null>(null);
  const [mix, setMix] = useState(readMix);
  const [on, setOn] = useState(false);
  const [remember, setRemember] = useState(() => {
    try { return typeof window !== "undefined" && localStorage.getItem("mz-auto") !== "0"; }
    catch { return false; }
  });
  const rememberSound = (value: boolean) => {
    setRemember(value);
    try { localStorage.setItem("mz-auto", value ? "1" : "0"); } catch {}
  };
  const [error, setError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const signal = useRef<HTMLButtonElement>(null);
  const synth = useRef<ReturnType<typeof createSound> | null>(null);
  const change = (prefs: Mix) => {
    setMix(prefs);
    synth.current?.mix(prefs);
    try { localStorage.setItem("mz-mix", JSON.stringify(prefs)); } catch {}
  };
  const stop = () => {
    const engine = synth.current;
    synth.current = null;
    engine?.dispose();
    setOn(false);
  };
  const start = async (explicit = false) => {
    if (!immersive || on || document.hidden) return;
    let engine = synth.current;
    try {
      if (!engine) {
        engine = createSound();
        synth.current = engine;
        engine.mix(mix);
      }
      if (!await engine.resume() || synth.current !== engine) return;
      setError(false);
      setOn(true);
      if (explicit) engine.cue("start");
    } catch {
      if (synth.current !== engine) return;
      stop();
      if (explicit) setError(true);
    }
  };
  const toggle = () => {
    rememberSound(!on);
    if (on) stop();
    else void start(true);
  };
  const master = useEffectEvent((enable: boolean) => {
    rememberSound(enable);
    if (enable) void start(true);
    else stop();
  });
  const attempt = useEffectEvent(() => {
    if (remember && !on && !reduced) void start();
  });
  useEffect(() => {
    if (!immersive || reduced || !remember || on) return;
    let active = true;
    const gesture = (e: MouseEvent | KeyboardEvent) => {
      if (!e.isTrusted || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e instanceof KeyboardEvent && (e.repeat || !["Enter", " "].includes(e.key))) return;
      if (e.target instanceof Element && e.target.closest(".silent,.entry-sound,.mode-toggle,.tools,input,textarea,[contenteditable]")) return;
      attempt();
    };
    const visible = () => { if (active && !document.hidden) attempt(); };
    queueMicrotask(visible);
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("click", gesture, true);
    window.addEventListener("keydown", gesture, true);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("click", gesture, true);
      window.removeEventListener("keydown", gesture, true);
    };
  }, [immersive, reduced, remember, on]);
  useEffect(() => {
    const off = listen(action => {
      if (action === "enable" || action === "silence") master(action === "enable");
      if (action === "chapter" || action === "assembly" || action === "command" || action === "discovery" || action === "dissolve" || action === "reconstruct" || action === "slide") {
        synth.current?.cue(action);
      }
    });
    const key = (e: KeyboardEvent) => {
      if (e.key === '\u0060' && !(e.target instanceof HTMLElement && e.target.closest("input,textarea,[contenteditable]"))) {
        e.preventDefault();
        setView(v => v === "Terminal" ? null : "Terminal");
        return;
      }
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k" || e.repeat) return;
      e.preventDefault();
      setView(v => v === "Commands" ? null : "Commands");
    };
    window.addEventListener("keydown", key);
    return () => {
      off();
      window.removeEventListener("keydown", key);
      synth.current?.dispose();
      synth.current = null;
    };
  }, []);
  useEffect(() => {
    if (!view) return;
    const el = dialog.current!;
    el.showModal();
    el.querySelector<HTMLInputElement>("input[type=search],input[name=command]")?.focus();
    if (view !== "Sound") synth.current?.cue("command");
    return () => el.close();
  }, [view]);
  useEffect(() => {
    if (!on) return;
    const hover = (e: PointerEvent) => {
      const link = e.target instanceof Element && e.target.closest("a,button");
      if (e.pointerType === "mouse" && link && !link.contains(e.relatedTarget as Node | null)) synth.current?.cue("hover");
    };
    const press = (e: MouseEvent) => {
      const el = e.target;
      if (!(el instanceof Element)) return;
      const a = el.closest("a");
      if (el.closest(".entry,.terminal,.frontier")) return;
      if (a) synth.current?.cue(a.pathname.includes("/work/") ? "work" : "navigate");
      else if (el.closest(".lab-card,.pv-shell")) synth.current?.cue("lab");
      else if (el.closest("button")) synth.current?.cue("press");
      else if (immersive && el.closest(".hero")) synth.current?.cue("metal");
    };
    const bars = signal.current!.querySelectorAll("i");
    const off = reduced || !immersive ? null : onTick((_, t) => {
      bars.forEach((bar, i) => { bar.style.transform = `scaleY(${0.8 + 0.38 * Math.sin(5 * t + i * 1.7)})`; });
    });
    document.addEventListener("pointerover", hover);
    document.addEventListener("click", press, true);
    return () => {
      off?.();
      bars.forEach(bar => bar.style.removeProperty("transform"));
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("click", press, true);
    };
  }, [on, immersive, reduced]);

  return <div className="tools">
    <button type="button" aria-label="Open commands" title="Commands (Ctrl or ⌘ K)" aria-keyshortcuts="Control+k Meta+k" onClick={() => setView("Commands")}>
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="8" cy="8" r="6"/><path d="m12.5 12.5 5 5"/>
      </svg><kbd>Ctrl K</kbd>
    </button>
    <button type="button" ref={signal} aria-label={`Sound settings, sound ${on ? "on" : "off"}`} title="Sound settings" data-on={on} onClick={() => setView("Sound")}>
      <i /><i /><i /><i /><i />
    </button>
    {on && <button type="button" className="mute" onClick={toggle} aria-label="Mute sound" title="Mute sound">×</button>}
    {view && <dialog ref={dialog} className="tool-dialog" aria-label={view} onCancel={() => setView(null)}
      onClick={e => { if (e.target === e.currentTarget) setView(null); }}>
      <div>
        <header><h2>{view}</h2><button type="button" onClick={() => setView(null)} aria-label="Close panel">×</button></header>
        {view === "Terminal" ? <Terminal close={() => setView(null)} /> : view === "Commands" ? <>
          <Commands close={() => setView(null)} />
          <button type="button" className="btn-ghost" onClick={() => setView("Terminal")}>Open terminal · &gt;_</button>
        </> : <>
          <button type="button" className="btn mode-toggle" disabled={!immersive} aria-pressed={on} onClick={toggle}>Sound {on ? "on" : "off"} <span className="pip" /></button>
          {(["music", "effects"] as const).map(k => {
            const level = `${k}Level` as const;
            const label = k === "music" ? "Music" : "Effects";
            return <div className="mix" key={k}>
              <label><input type="checkbox" checked={mix[k]} onChange={e => change({ ...mix, [k]: e.target.checked })} /> {label}</label>
              <input type="range" min="0" max="100" aria-label={label + " volume"} value={mix[level]} disabled={!mix[k]}
                onChange={e => change({ ...mix, [level]: e.target.valueAsNumber })} />
              <output>{mix[level]}%</output>
            </div>;
          })}
          {immersive && !reduced && <label className="remember">
            <input type="checkbox" checked={remember} onChange={e => { rememberSound(e.target.checked); if (!on && !e.target.checked) stop(); }} /> Resume sound when the browser allows
          </label>}
          <small>Your mix is saved on this device. Muting clears automatic playback. Engineer Mode stays silent.</small>
          {home && immersive && !reduced &&
            <button className="btn-ghost" type="button" onClick={() => {
              setView(null);
              emit("replay");
            }}>Replay intro ↻</button>}
          {error && <p role="alert">Audio is unavailable. Check browser playback permissions.</p>}
        </>}
      </div>
    </dialog>}
  </div>;
}
