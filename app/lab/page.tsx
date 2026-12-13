import type { Metadata } from "next";
import LabView from "@/ui/LabView";

export const metadata: Metadata = {
  title: "Engineering Lab — Maurya Kandula",
  description: "Interactive client-side demonstrations of neural forward passes, CV landmarks, curl fields, SHA-256 hashing, WebSockets, and ML metrics.",
};

export default function LabPage() {
  return <LabView />;
}
