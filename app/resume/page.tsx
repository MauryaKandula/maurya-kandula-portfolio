import type { Metadata } from "next";
import ResumeView from "@/ui/ResumeView";

export const metadata: Metadata = {
  title: "Resume — Kandula Paul Saketh Maurya",
  description: "One-page ATS-friendly engineering resume for Kandula Paul Saketh Maurya (B.Tech CSE, Andhra University 2023–2027).",
};

export default function ResumePage() {
  return <ResumeView />;
}
