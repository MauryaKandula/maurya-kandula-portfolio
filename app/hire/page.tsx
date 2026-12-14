import { pageMeta } from "@/lib/siteConfig";
import HireView from "@/ui/HireView";

export const metadata = pageMeta("/hire",
  "Hire Maurya Kandula — Recruitment & Hiring Centre",
  "Fast recruiter evaluation for Kandula Paul Saketh Maurya: ATS resume download, verified projects, case studies, skills, and hiring availability.",
);

export default function HirePage() {
  return <HireView />;
}
