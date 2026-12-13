import type { Metadata } from "next";
import HireView from "@/ui/HireView";

export const metadata: Metadata = {
  title: "Hire Maurya Kandula — Recruitment & Hiring Centre",
  description:
    "Fast recruiter evaluation for Kandula Paul Saketh Maurya: ATS resume download, verified projects, case studies, skills, and hiring availability.",
};

export default function HirePage() {
  return <HireView />;
}
