import { caseStudiesPart1 } from "./data/caseStudiesPart1";
import { caseStudiesPart2, clusteringSweepData, digitCvLeaderboard } from "./data/caseStudiesPart2";
import type { CaseStudy } from "./data/types";

export * from "./data/types";
export * from "./data/projects";
export { digitCvLeaderboard, clusteringSweepData };

export const caseStudies: Record<string, CaseStudy> = {
  ...caseStudiesPart1,
  ...caseStudiesPart2,
};

export const caseStudySlugs = Object.keys(caseStudies);
