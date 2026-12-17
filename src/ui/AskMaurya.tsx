"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { identity, projects } from "@/content";
import { xeroOS } from "@/data/projects";
import { skillNetwork } from "@/data/skills";
import { withBase } from "@/lib/siteConfig";

interface GuideReply {
  role: "user" | "guide";
  text: string;
  links?: { label: string; href: string; external?: boolean }[];
}

const SUGGESTED_QUESTIONS = [
  "What are Maurya's strongest shipped projects?",
  "Tell me about XERO and CyberNotes",
  "What verified ML / Computer Vision results exist?",
  "What roles and availability does Maurya have?",
  "How can I download the resume or contact Maurya?",
];

function answerQuery(raw: string): Omit<GuideReply, "role"> {
  const q = raw.toLowerCase().trim();

  if (/xero[ -]?os\b|current (flagship|project)|operating system/.test(q)) return {
    text: [xeroOS.name, xeroOS.status, xeroOS.summary, xeroOS.limitationNote].join(" · "),
    links: [{ label: "Planned architecture", href: "/#xero-os" }, { label: "XERO companion", href: "/work/xero" }],
  };
  // Direct project lookup
  const named = projects.filter(p => p !== xeroOS && [p.name.toLowerCase(), p.slug.replace(/-/g, " "), p.slug]
    .some(term => term.length > 2 && q.includes(term)));
  if (named.length > 1) {
    return {
      text: named.map(p => `${p.name} · ${p.status} — ${p.summary}`).join(" "),
      links: named.map(p => ({ label: p.name, href: p.hasCaseStudy ? "/work/" + p.slug : "/projects#" + p.slug })),
    };
  }
  if (named.length) {
    const [p] = named;
    const links: { label: string; href: string; external?: boolean }[] = [];
    if (p.hasCaseStudy) links.push({ label: `${p.name} Case Study`, href: `/work/${p.slug}` });
    if (p.repoUrl) links.push({ label: "GitHub Repo ↗", href: p.repoUrl, external: true });
    if (p.releaseUrl) links.push({ label: "Release ↗", href: p.releaseUrl, external: true });
    if (p.liveUrl) links.push({ label: "Live Site ↗", href: p.liveUrl, external: true });
    return {
      text: `${p.name} (${p.status}) — ${p.summary}${p.metricsSummary ? ` Verified highlight: ${p.metricsSummary}.` : ""} Note: ${p.limitationNote}`,
      links,
    };
  }

  // Resume / Contact / Hiring
  if (/(resume|cv|pdf|hire|hiring|job|role|intern\b|availab|contact|email|reach)/.test(q)) {
    return {
      text: `${identity.fullName} is a ${identity.degree} undergraduate at ${identity.university} (${identity.educationPeriod}), open to Software Engineering, Full-Stack, Applied AI, and Creative Engineering internships and entry-level roles. Email directly at ${identity.email} or grab the 1-page ATS PDF.`,
      links: [
        { label: "Hiring Centre", href: "/hire" },
        { label: "Download Resume PDF", href: withBase(identity.resumePdf), external: true },
        { label: "Web Resume", href: "/resume" },
        { label: `Email ${identity.email}`, href: `mailto:${identity.email}`, external: true },
      ],
    };
  }

  // Education / About / Background
  if (/(education|university|andhra|college|degree|about|who|background|internship|hackathon)/.test(q)) {
    return {
      text: `${identity.fullName} is pursuing ${identity.degree} at ${identity.university} (${identity.educationPeriod}). Through coursework, an AIML internship (Handwritten Digit Recognition, Wholesale Customer Segmentation, Drive Safe AI), and self-directed hackathon builds, he ships desktop utilities, full-stack web apps, and applied AI prototypes.`,
      links: [
        { label: "About Section", href: "/#about" },
        { label: "Hiring Centre", href: "/hire" },
      ],
    };
  }

  // ML / CV / Metrics
  if (/(ml|machine learning|vision|accuracy|metric|benchmark|result|deepfake|digit|cluster)/.test(q)) {
    return {
      text: "Verified empirical results: (1) Handwritten Digit Recognition — 97.11% accuracy & 97.10% Macro F1 on 1,797 untouched UCI writer-separated test digits (Calibrated RBF SVM). (2) DeepGuard — 70% accuracy on YuNet face crops in an experimental 50-portrait Kaggle pilot (21 pytest checks). (3) Drive Safe AI — 3.33 ms median / 5.54 ms p95 smoke latency on MediaPipe landmarks. (4) Customer Segmentation — 0.2903 silhouette & 1.0000 5-seed ARI at k=2 (modest exploratory separation).",
      links: [
        { label: "Digit Recognition Case Study", href: "/work/digit-recognition" },
        { label: "DeepGuard Case Study", href: "/work/deepguard" },
        { label: "Engineering Lab", href: "/lab" },
      ],
    };
  }

  // Skills / Tech stack match
  const matchedSkills = skillNetwork.filter(
    (s) => q.includes(s.name.toLowerCase()) || (s.id.length > 2 && q.includes(s.id)) || q.includes(s.category.toLowerCase()),
  );
  if (matchedSkills.length > 0 || /(skill|stack|tech|language|webgl|shader|python|typescript|react|electron|pyqt)/.test(q)) {
    const picked = matchedSkills[0];
    if (picked) {
      return {
        text: `${picked.name} (${picked.category} · ${picked.maturity === "learning" ? "Currently Learning" : "Demonstrated"}): ${picked.howUsed}`,
        links: [
          ...picked.projects.map((p) => ({ label: p.name, href: p.href })),
          { label: "Interactive Skills Network", href: "/#skills" },
        ],
      };
    }
    return {
      text: "Core demonstrated stack: TypeScript, Python, JavaScript, SQL, GLSL, React 19, Next.js 16, Express 4, Node.js 24 (node:sqlite), PyQt6, Electron, Colyseus WebSockets, Three.js / R3F, TensorFlow/Keras, OpenCV YuNet, MediaPipe, and scikit-learn. Currently deepening Rust, PostgreSQL, and PyTorch/ONNX optimization.",
      links: [
        { label: "Explore Interactive Skills Network", href: "/#skills" },
        { label: "Engineering Lab", href: "/lab" },
      ],
    };
  }

  // Strongest / flagship projects default
  if (/(project|best|strongest|flagship|work|build|portfolio|shipped|release)/.test(q)) {
    return {
      text: "Top verified builds include CyberNotes v2.1.0 (Released Windows PyQt6 sticky notes), XERO (AI Dynamic Island & Gemini Live/Ollama companion), ToolForge (5-module React/Express/SQLite developer suite preview), RYFT.io (Colyseus multiplayer space arena), Angel X v1.0.0 (Electron HUD + local whisper.cpp STT), ChocoTreat (Live GitHub Pages boutique), and DeepGuard (YuNet + EfficientNetB0 + Grad-CAM research lab).",
      links: [
        { label: "Selected Work", href: "/#work" },
        { label: `All ${projects.length} Projects`, href: "/projects" },
        { label: "XERO Case Study", href: "/work/xero" },
        { label: "CyberNotes Case Study", href: "/work/cyber-notes" },
      ],
    };
  }

  return {
    text: `I search Maurya's verified portfolio records locally (14 public entries, 11 case studies, 15 skill categories, education, and hiring info). Try asking about a specific project (XERO, CyberNotes, ToolForge, DeepGuard, RYFT.io), verified ML metrics, skills, or hiring availability.`,
    links: [
      { label: "Project Archive", href: "/projects" },
      { label: "Hiring Centre", href: "/hire" },
      { label: "Resume", href: "/resume" },
    ],
  };
}

export default function AskMaurya() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<GuideReply[]>([
    {
      role: "guide",
      text: "Hi — I'm Ask Maurya, an automated portfolio guide searching Maurya's verified projects, skills, education, and resume locally (not live chat). Pick a prompt or ask a question below.",
      links: [
        { label: "Hiring Centre", href: "/hire" },
        { label: "Project Archive", href: "/projects" },
      ],
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = answerQuery(clean);
    setMessages((prev) => [...prev, { role: "user", text: clean }, { role: "guide", ...reply }]);
    setInput("");
    setTimeout(() => {
      if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    }, 20);
  };

  return (
    <div className="ask-root no-print">
      {open && (
        <section
          id="ask-maurya-panel"
          className="ask-panel"
          role="dialog"
          aria-label="Ask Maurya — Automated Portfolio Guide"
        >
          <header className="ask-header">
            <div>
              <strong>Ask Maurya</strong>
              <span className="mono ask-sub">Automated Portfolio Guide · Verified Local Knowledge</span>
            </div>
            <button type="button" className="ask-close" onClick={() => setOpen(false)} aria-label="Close Ask Maurya">
              ×
            </button>
          </header>

          <div ref={listRef} className="ask-messages" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`ask-msg ask-${m.role}`}>
                <p>{m.text}</p>
                {m.links && m.links.length > 0 && (
                  <div className="ask-links">
                    {m.links.map((l) =>
                      l.external ? (
                        <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="ask-link">
                          {l.label}
                        </a>
                      ) : (
                        <Link key={l.label} href={l.href} className="ask-link" onClick={() => setOpen(false)}>
                          {l.label}
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="ask-suggestions" aria-label="Suggested questions">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button key={q} type="button" className="ask-chip" onClick={() => ask(q)}>
                {q}
              </button>
            ))}
          </div>

          <form
            className="ask-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <label htmlFor="ask-maurya-input" className="sr-only">Ask about projects, skills, or hiring</label>
            <input
              id="ask-maurya-input"
              type="text"
              placeholder="Ask about XERO, ML metrics, skills, hiring..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary ask-send">Ask</button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="ask-fab"
        aria-expanded={open}
        aria-controls="ask-maurya-panel"
        onClick={() => setOpen((v) => !v)}
        data-cursor="Guide"
      >
        <span className="ask-fab-dot" aria-hidden="true" />
        <span>{open ? "Close Guide" : "Ask Maurya"}</span>
      </button>
    </div>
  );
}
