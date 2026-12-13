"use client";
import type { PreviewKind } from "@/content";
import { usePortfolioMode } from "@/ui/ModeContext";
import { CyberNotesPreview, DeepGuardPreview, ToolForgePreview, XeroPreview } from "./PreviewModulesA";
import {
  AngelXPreview,
  ChocoTreatPreview,
  CustomerSegPreview,
  DigitRecognitionPreview,
  DriveSafePreview,
  DuplicateCleanerPreview,
  RyftPreview,
} from "./PreviewModulesB";

/** Renders the tailored interactive preview for each project, pausing live ticks in Engineer/reduced-motion modes. */
export default function ProjectPreview({ kind }: { kind: PreviewKind }) {
  const { immersive, reduced } = usePortfolioMode();
  const animate = immersive && !reduced;

  switch (kind) {
    case "xero":
      return <XeroPreview animate={animate} />;
    case "cyber-notes":
      return <CyberNotesPreview />;
    case "toolforge":
      return <ToolForgePreview />;
    case "deepguard":
      return <DeepGuardPreview />;
    case "ryft-io":
      return <RyftPreview animate={animate} />;
    case "angel-x":
      return <AngelXPreview />;
    case "drive-safe-ai":
      return <DriveSafePreview />;
    case "chocotreat":
      return <ChocoTreatPreview />;
    case "duplicate-cleaner":
      return <DuplicateCleanerPreview />;
    case "digit-recognition":
      return <DigitRecognitionPreview />;
    case "customer-segmentation":
      return <CustomerSegPreview />;
    case "mindmate":
      return (
        <div className="pv-shell">
          <div className="pv-bar"><span className="pv-tag">HOSTED CHATBASE WRAPPER</span></div>
          <p className="pv-caption">Distraction-free HTML/CSS front end embedding a third-party hosted Chatbase conversational widget (non-clinical demo).</p>
        </div>
      );
    case "profile":
      return (
        <div className="pv-shell">
          <div className="pv-bar"><span className="pv-tag">GITHUB PROFILE TELEMETRY</span></div>
          <p className="pv-caption">Custom `system-panel.svg` and structured mission index organizing public releases and deployments at github.com/MauryaKandula.</p>
        </div>
      );
    case "ai-os":
      return (
        <div className="pv-shell">
          <div className="pv-bar"><span className="pv-tag">CONCEPTUAL ARCHITECTURE</span><span className="pv-badge-muted">Concept Only</span></div>
          <p className="pv-caption">Exploratory design exploring how XERO&apos;s Dynamic Island voice bar and local/cloud tool routing could form an ambient desktop layer (no OS kernel implemented).</p>
        </div>
      );
  }
}
