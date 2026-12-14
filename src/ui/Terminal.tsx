"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { identity, projects } from "@/data/projects";
import { signal, state } from "@/engine/state";
import { usePortfolioMode } from "./ModeContext";

type Reply = { text: string; href?: string; label?: string };
const pages: Record<string, Reply> = {
  help: { text: "whoami · about · projects · skills · lab · frontier · resume · contact · clear. Try sonar or midnight." },
  whoami: { text: [identity.fullName, identity.degree, identity.university, identity.educationPeriod].join(" · ") },
  about: { text: identity.aboutPhilosophy, href: "/#about", label: "Background" },
  projects: { text: projects.length + " public entries · " + projects.filter(p => p.hasCaseStudy).length + " case studies. Enter a project slug, e.g. xero.", href: "/projects", label: "Browse projects" },
  skills: { text: identity.roles, href: "/#skills", label: "Inspect skills" },
  lab: { text: "Explore eight technical demonstrations, from inference to file hashing.", href: "/lab", label: "Open lab" },
  frontier: { text: "Three proposed systems with working simulations.", href: "/#frontier", label: "Explore concepts" },
  resume: { text: identity.fullName, href: identity.resumePage, label: "Read or download résumé" },
  contact: { text: identity.email, href: "/hire#card", label: "Contact card" },
};

export default function Terminal({ close }: { close: () => void }) {
  const [lines, setLines] = useState<(Reply & { cmd: string })[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const { immersive, reduced } = usePortfolioMode();
  function run(cmd: string) {
    const project = projects.find(p => p.slug === cmd);
    if (cmd === "clear") { setLines([]); return; }
    let reply: Reply = { text: "Unknown command. Type help for available commands." };
    if (Object.hasOwn(pages, cmd)) reply = pages[cmd];
    if (project) reply = { text: project.summary, label: project.name, href: project.hasCaseStudy ? "/work/" + cmd : "/projects#" + cmd };
    const secret = cmd === "midnight" || cmd === "sonar";
    if (secret && (!immersive || reduced)) reply = { text: "This visual effect is available with cinematic motion enabled." };
    else if (secret) {
      if (cmd === "midnight") state.night = !state.night;
      else state.clicks.push({ x: 0.5, y: 0.5, px: 0.5, py: 0.5, t: performance.now() });
      signal("discovery");
      close();
      return;
    }
    signal("command");
    setLines(prev => [...prev.slice(-5), { cmd, ...reply }]);
  }
  return <form className="terminal" onSubmit={e => {
    e.preventDefault();
    const field = input.current!;
    const command = field.value.trim().toLowerCase();
    field.value = "";
    if (command) run(command);
  }}>
    <small>ABYSS / local guide · type help</small>
    <div role="log" aria-label="Terminal output" ref={node => { if (node) node.scrollTop = node.scrollHeight; }}>
      {lines.map(({ cmd, text, href, label }, i) => <div key={i}>
        <b>› {cmd}</b><p>{text}</p>
        {href && <Link onClick={close} href={href}>{label} ↗</Link>}
      </div>)}
    </div>
    <input ref={input} type="text" name="command" autoComplete="off" autoCapitalize="none" spellCheck={false}
      maxLength={60} aria-label="Terminal command" placeholder="› whoami" />
    <button type="submit" className="btn-ghost">Run command ↵</button>
  </form>;
}
