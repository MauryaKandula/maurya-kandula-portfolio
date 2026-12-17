"use client";
import { useEffect, useRef, useState } from "react";
import { chapters } from "@/data/projects";
import { signal, state } from "@/engine/state";

export default function Chapters() {
  const rail = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [meters, setMeters] = useState(0);
  useEffect(() => {
    const node = rail.current!;
    const sections = chapters.map(([id]) => document.getElementById(id)!);
    let current = -1;
    let offsets: number[] = [];
    let range = 1;
    const update = () => {
      const progress = Math.min(1, Math.max(0, window.scrollY / range));
      node.style.setProperty("--depth", String(progress));
      setMeters(Math.round(progress * 4000));
      const index = Math.max(0, offsets.filter(y => y <= window.scrollY + innerHeight * 0.36).length - 1);
      state.ocean.chapter = index;
      if (current === index) return;
      if (current >= 0) signal("chapter");
      current = index;
      setActive(index);
    };
    const measure = () => {
      offsets = sections.map(el => el.getBoundingClientRect().top + window.scrollY);
      range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, []);
  const zone = meters < 400 ? "SURFACE" : meters < 1500 ? "TWILIGHT" : meters < 3000 ? "MIDNIGHT" : "ABYSS";
  return <nav ref={rail} className="depth" aria-label="Chapters">
    <span aria-hidden="true" className="depth-line" />
    {chapters.map(([id, label], index) =>
      <a key={id} href={"#" + id} aria-current={index === active ? "location" : undefined}>
        <span>{label}</span>
      </a>)}
    <output className="depth-readout mono" aria-hidden="true">{meters}m · {zone}</output>
  </nav>;
}
