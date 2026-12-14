import { pageMeta } from "@/lib/siteConfig";
import ArchiveView from "@/ui/ArchiveView";

export const metadata = pageMeta("/projects",
  "Project Archive — Maurya Kandula",
  "Searchable and filterable archive of verified software, applied AI, computer vision, desktop, and game projects.",
);

export default function ProjectsPage() {
  return <ArchiveView />;
}
