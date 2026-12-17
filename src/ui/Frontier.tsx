"use client";
import { useState } from "react";
import Link from "next/link";
import { frontier, projects } from "@/data/projects";
import { signal } from "@/engine/state";

function Atlas() {
  const [online, setOnline] = useState([true, true, true]);
  const [failover, setFailover] = useState(true);
  const live = online.flatMap((up, i) => up ? [i] : []);
  const loads = [0, 0, 0];
  let lost = 0;
  const batch = 120;
  for (let i = 0; i < batch; i++) {
    const target = failover && live.length ? live[i % live.length] : i % online.length;
    if (online[target]) loads[target]++;
    else lost++;
  }
  return <>
    <div className="topology">
      <svg viewBox="0 0 440 205" aria-hidden="true">
        <defs>
          <radialGradient id="port"><stop stopColor="#cdf9ff"/><stop offset=".2" stopColor="#3bcdff"/><stop offset="1" stopColor="#0056b8" stopOpacity=".12"/></radialGradient>
        </defs>
        <path d="M 15 102 H 102" stroke="#37e5ff" strokeDasharray="3 4" />
        <circle cx="106" cy="102" r="43" fill="url(#port)" />
        <circle cx="106" cy="102" r="33" fill="none" stroke="#62eaff" />
        <text x="106" y="161">Gateway</text>
        {online.map((up, i) => {
          const y = 33 + i * 69;
          return <g key={i} stroke={up ? "#58dbff" : "#677697"}>
            <path d={`M139 102 C230 102 220 ${y} 300 ${y}`} fill="none" strokeDasharray={up ? undefined : "4 6"} strokeWidth={up ? 1 + loads[i] / 27 : 1} />
            <rect x="300" y={y - 21} width="128" height="42" rx="10" fill={up ? "#093664" : "#0c1429"} />
            <text x="364" y={y + 5} stroke="none">{String.fromCharCode(65 + i)} · {up ? loads[i] : "offline"}</text>
          </g>;
        })}
      </svg>
    </div>
    <div className="replicas">
      {online.map((up, i) => <button key={i} aria-pressed={up} onClick={() => setOnline(online.map((v, j) => j === i ? !v : v))}>
        {String.fromCharCode(65 + i)} {up ? "online" : "offline"}</button>)}
      <label><input type="checkbox" checked={failover} onChange={e => setFailover(e.target.checked)} /> Failover</label>
    </div>
    <output>{batch - lost} / {batch} routed · {lost} dropped</output>
  </>;
}

// Each item is [score, reference class], for the teaching example only.
const sample = [[4,0],[13,0],[18,0],[26,0],[33,1],[35,0],[44,0],[49,1],[55,1],[60,0],[67,0],[74,1],[77,1],[82,0],[84,1],[91,1],[94,1],[98,1]];
function Prism() {
  const [cut, setCut] = useState(60);
  const positive = sample.filter(([score]) => score >= cut);
  const tp = positive.filter(([, y]) => y).length;
  const missed = sample.filter(([score, y]) => score < cut && y).length;
  return <>
    <svg viewBox="0 0 440 185" aria-hidden="true">
      <rect x={20 + cut * 4} y="12" width={(100 - cut) * 4} height="138" fill="#007bdd" opacity=".16" />
      <path d={`M${20 + cut * 4} 10 v145`} stroke="#fff" strokeDasharray="4 3" />
      {sample.map(([score, y], i) => <circle key={score} cx={20 + score * 4} cy={(y ? 32 : 97) + i % 3 * 14} r="5.8"
        fill={Number(score >= cut) === y ? "#52eefa" : "#ffb56a"} />)}
      <text x="220" y="178">Cyan · correct / Amber · error</text>
    </svg>
    <label>Threshold {cut}% <input type="range" min="0" max="100" value={cut} onChange={e => setCut(+e.target.value)} /></label>
    <output>{tp} true positives · {positive.length - tp} false alarms · {missed} missed</output>
  </>;
}

function Echo() {
  const [query, setQuery] = useState("python audio");
  const words = [...new Set(query.toLowerCase().match(/[a-z0-9]+/g))];
  const matches = projects.map(p => {
    const tokens = new Set([p.name, p.summary, ...p.stack].join(" ").toLowerCase().match(/[a-z0-9]+/g));
    return { p, hits: words.filter(w => tokens.has(w)) };
  }).filter(x => x.hits.length).sort((a, b) => b.hits.length - a.hits.length);
  return <>
    <input type="search" aria-label="Search sample notes" maxLength={96} placeholder="Try SQLite or audio" value={query} onChange={e => setQuery(e.target.value)} />
    <output>{matches.length} matching notes · Showing up to three</output>
    {matches.slice(0, 3).map(({ p, hits }) => <Link key={p.slug} className="note-hit" href={p.hasCaseStudy ? "/work/" + p.slug : "/projects#" + p.slug}>
      <b>{p.name} ↗</b><span>{hits.join(" · ")}</span></Link>)}
  </>;
}

const demos = [Atlas, Prism, Echo];
export default function Frontier() {
  const [index, setIndex] = useState(0);
  const Demo = demos[index];
  const item = frontier[index];
  return <section className="block reveal" id="frontier" aria-labelledby="frontier-h">
    <p className="eyebrow">CHAPTER VI — BEYOND · FUTURE SYSTEMS &amp; R&amp;D</p>
    <h2 id="frontier-h">Future Systems <span>— Engineering Frontier</span></h2>
    <div className="frontier" onClick={e => { if ((e.target as Element).closest("button,input")) signal("discovery"); }}>
      <div className="concepts">
        <p>Three concepts I want to explore. Each has a working browser experiment here. The full products are proposals.</p>
        {frontier.map((f, i) => <button key={f.name} aria-pressed={index === i} onClick={() => setIndex(i)}>
          <b>{f.name}</b><span>{f.field}</span>
        </button>)}
      </div>
      <article className="console-glass" aria-label={item.name + " experiment"}>
        <p className="eyebrow">{item.name} / Concept · {index === 2 ? "Local demo" : "Simulation"}</p>
        <h3>{item.title}</h3>
        <p>{item.detail}</p>
        <Demo />
      </article>
    </div>
  </section>;
}
