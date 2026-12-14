import { pageMeta } from "@/lib/siteConfig";
import LabView from "@/ui/LabView";

export const metadata = pageMeta("/lab",
  "Engineering Lab — Maurya Kandula",
  "Interactive client-side demonstrations of neural forward passes, CV landmarks, curl fields, SHA-256 hashing, WebSockets, and ML metrics.",
);

export default function LabPage() {
  return <LabView />;
}
