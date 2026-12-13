import type { Metadata } from "next";
import ArchiveView from "@/ui/ArchiveView";

export const metadata: Metadata = {
  title: "Project Archive — Maurya Kandula",
  description: "Searchable and filterable archive of verified software, applied AI, computer vision, desktop, and game projects.",
};

export default function ProjectsPage() {
  return <ArchiveView />;
}
