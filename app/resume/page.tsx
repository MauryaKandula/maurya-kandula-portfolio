import { pageMeta } from "@/lib/siteConfig";
import ResumeView from "@/ui/ResumeView";

export const metadata = pageMeta("/resume",
  "Resume — Kandula Paul Saketh Maurya",
  "One-page ATS-friendly engineering resume for Kandula Paul Saketh Maurya (B.Tech CSE, Andhra University 2023–2027).",
);

export default function ResumePage() {
  return <ResumeView />;
}
