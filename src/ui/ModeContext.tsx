/* eslint-disable react-hooks/set-state-in-effect -- post-hydration client capability detection (WebGL2, reduced motion, localStorage) */
"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { state } from "@/engine/state";

export type Mode = "pending" | "immersive" | "engineer";

interface ModeContextValue {
  mode: Mode;
  immersive: boolean;
  reduced: boolean;
  notice: string | null;
  toggleMode: () => void;
  onWebGLFail: (why: string) => void;
}

const ModeContext = createContext<ModeContextValue>({
  mode: "pending",
  immersive: false,
  reduced: false,
  notice: null,
  toggleMode: () => {},
  onWebGLFail: () => {},
});

function hasWebGL2(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    const ok = !!gl && (!!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float"));
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>("pending");
  const [reduced, setReduced] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncRm = () => {
      state.reduced = mq.matches;
      setReduced(mq.matches);
    };
    syncRm();
    mq.addEventListener("change", syncRm);

    const q = new URLSearchParams(location.search).get("mode");
    let saved = null;
    try { saved = localStorage.getItem("mz-mode"); } catch {}
    let m: Mode = q === "engineer" || (!q && saved === "engineer") ? "engineer" : "immersive";
    if (m === "immersive" && !hasWebGL2()) {
      m = "engineer";
      setNotice("WebGL 2 with float render targets isn't available here, so Engineer Mode was opened instead.");
    }
    setMode(m);
    return () => mq.removeEventListener("change", syncRm);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("eng-scroll", mode === "engineer");
  }, [mode]);

  const onWebGLFail = useCallback((why: string) => {
    setNotice(`${why}. Switched to Engineer Mode.`);
    setMode("engineer");
  }, []);

  const toggleMode = useCallback(() => {
    setMode((prev) => {
      const next: Mode = prev === "engineer" ? "immersive" : "engineer";
      try { localStorage.setItem("mz-mode", next); } catch {}
      setNotice(null);
      return next;
    });
  }, []);

  return (
    <ModeContext.Provider
      value={{
        mode,
        immersive: mode === "immersive",
        reduced,
        notice,
        toggleMode,
        onWebGLFail,
      }}
    >
      {children}
    </ModeContext.Provider>
  );
}

export function usePortfolioMode() {
  return useContext(ModeContext);
}
