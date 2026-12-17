export const ARCHIVE_CATEGORIES = [
  "All",
  "Artificial Intelligence",
  "Machine Learning",
  "Computer Vision",
  "Full-Stack",
  "Desktop",
  "Android and Mobile",
  "Game Development",
  "Developer Tools",
  "Automation",
  "Research",
  "Concepts",
] as const;

export type ArchiveCategory = (typeof ARCHIVE_CATEGORIES)[number];

export type ProjectStatus =
  | "In Active Development"
  | "Released"
  | "Deployed"
  | "Working Prototype"
  | "Development Preview"
  | "Experimental Research"
  | "Academic Project"
  | "Concept"
  | "Archived";

export type PreviewKind =
  | "xero"
  | "cyber-notes"
  | "toolforge"
  | "deepguard"
  | "ryft-io"
  | "angel-x"
  | "drive-safe-ai"
  | "chocotreat"
  | "duplicate-cleaner"
  | "digit-recognition"
  | "customer-segmentation"
  | "mindmate"
  | "profile"
  | "ai-os";

export interface ProjectEntry {
  slug: string;
  name: string;
  subtitle: string;
  status: ProjectStatus;
  categories: Exclude<ArchiveCategory, "All">[];
  featured: boolean;
  previewKind: PreviewKind;
  summary: string;
  problem: string;
  stack: string[];
  repoUrl?: string;
  releaseUrl?: string;
  liveUrl?: string;
  metricsSummary?: string;
  limitationNote: string;
  hasCaseStudy: boolean;
}

export interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  w?: number;
  accent?: "blue" | "cyan" | "neutral";
}

export interface ArchEdge {
  from: string;
  to: string;
  label?: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  categories: Exclude<ArchiveCategory, "All">[];
  previewKind: PreviewKind;
  problemStatement: string;
  solution: string;
  overview: string;
  architectureSummary: string;
  architectureNodes: ArchNode[];
  architectureEdges: ArchEdge[];
  technologySelection: { tech: string; role: string; rationale: string }[];
  implementationDetails: string[];
  dataFlow: string[];
  engineeringDecisions: { decision: string; reasoning: string }[];
  challengesAndTradeoffs: { challenge: string; tradeoff: string }[];
  testingAndEvaluation: string;
  actualResults: { metric: string; value: string; context: string }[];
  limitations: string[];
  futureImprovements: string[];
  visualAssets: { label: string; src?: string; note: string }[];
  links: {
    repo?: string;
    release?: string;
    live?: string;
  };
}

export interface SkillGroup {
  title: string;
  summary: string;
  skills: { name: string; projects: string[]; href: string }[];
}

export interface GitHubRepoItem {
  name: string;
  language: string;
  description: string;
  htmlUrl: string;
  homepage?: string;
  releaseTag?: string;
  updatedAt: string;
}
