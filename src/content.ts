/** Verified content. Project data comes from the public GitHub repositories (descriptions/languages as published). */
export const identity = {
  name: "MAURYA KANDULA",
  roles: "Software Engineering · Full-Stack Development · Applied AI",
  tagline: ["ENGINEERING", "THE", "UNEXPECTED."],
  education: "Computer Science Engineering student at Andhra University (AU Vizag).",
  github: "https://github.com/MauryaKandula",
  // TODO(owner): supply the resume PDF (public/resume.pdf) and a contact email before launch.
  resume: "/resume.pdf",
};

export interface Project { name: string; blurb: string; lang: string; href: string }

export const projects: Project[] = [
  { name: "CyberNotes", lang: "Python", href: "https://github.com/MauryaKandula/cyber-notes", blurb: "Cyberpunk neon sticky notes for Windows: PyQt6 glass UI, freehand ink and local SQLite persistence." },
  { name: "DeepGuard AI", lang: "Python", href: "https://github.com/MauryaKandula/deepguard-ai", blurb: "Local deepfake screening for images, video and live camera with TensorFlow, OpenCV and Flask." },
  { name: "ToolForge", lang: "TypeScript", href: "https://github.com/MauryaKandula/Web-dev", blurb: "Developer toolkit preview with five workflow tools, a React client and an Express API." },
  { name: "Ryft.io", lang: "TypeScript", href: "https://github.com/MauryaKandula/Ryft.io", blurb: "Real-time multiplayer cyberpunk space arena with faction ship loadouts and Colyseus matches." },
  { name: "Drive Safe AI", lang: "Python", href: "https://github.com/MauryaKandula/drive-safe-ai", blurb: "Real-time driver drowsiness and distraction detection internship project." },
  { name: "DuplicateCleaner", lang: "Python", href: "https://github.com/MauryaKandula/DuplicateCleaner", blurb: "Windows duplicate-file finder using SHA-256 content checks and a recoverable-space preview." },
];
