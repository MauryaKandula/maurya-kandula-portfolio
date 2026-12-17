import { identity } from "@/data/projects";
import { pageMeta, withBase } from "@/lib/siteConfig";

export const metadata = pageMeta("/legal", "Privacy, terms and credits", "How this portfolio works, what it stores and who owns the material.");

export default function Legal() {
  return (
    <main className="page-main legal">
      <header className="page-hero"><p className="eyebrow">MAURYA / ZERO · 14 December 2026</p>
        <h1>Privacy, terms and credits</h1>
      </header>
      <section className="case-section" id="privacy">
        <h2>Privacy Policy</h2>
        <p>This portfolio sets no tracking cookies and includes no visitor analytics. Search, the local terminal, lab demos and Ask Maurya run in your browser. Terminal history clears when you close it. The guide keeps your messages in memory until you reload or leave the site. Sound is synthesized locally without a microphone. Cinematic mode tries to play sound automatically or after your first interaction. Muting disables automatic playback.</p>
        <p>Your browser remembers the viewing mode, sound mix and optional playback preference in local storage. Session storage tracks whether the introduction has played and caches public GitHub activity for up to 30 minutes of reuse. Clear site data to reset these preferences.</p>
        <p>GitHub Pages logs visitor IP addresses for security. Near the activity section, your browser requests public repository updates from GitHub. The activity request sends network information, including your IP address. Case-study asset links contact GitHub only when you open them. Fonts are served with the site.</p>
        <p>Read the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub privacy statement</a>. Other linked sites apply their own policies. Email links open your mail app. If you send a message, Maurya receives your address and the details you include to respond to your enquiry.</p>
        <p>For questions, corrections or requests to delete correspondence, contact <a href={`mailto:${identity.email}`}>{identity.email}</a>.</p>
      </section>
      <section className="case-section" id="terms">
        <h2>Terms of Use</h2>
        <p>Use the portfolio to explore projects and assess work. You may share links and use the résumé and contact card for professional enquiries. Lab simulations illustrate engineering concepts. Project results apply to their documented test conditions.</p>
        <p>Each linked repository or service has its own terms. Check its licence before reusing materials. Please report broken links or attribution issues by email.</p>
      </section>
      <section className="case-section" id="rights">
        <h2>Copyright and Attribution</h2>
        <p>© 2026 {identity.fullName} for eligible original work owned by the author. Project screenshots, marks, collaborative contributions, fonts and other third-party materials remain with their respective rights holders. No new software licence is granted here.</p>
        <p>Case studies link to repository diagrams, charts, screenshots and icons without embedding those assets.
          See the <a href="https://github.com/MauryaKandula/cyber-notes/blob/main/LICENSE">CyberNotes MIT licence</a> and
          the <a href="https://github.com/MauryaKandula/angel-x/blob/main/LICENSE">Angel X source and GPL v3 notice</a>,
          which credits Kandula Paul Saketh Maurya and Cue contributors.</p>
        <p>The ambient score and interface sounds use original oscillator sequences written for MAURYA / ZERO. They contain no sampled recordings.</p>
      </section>
      <section className="case-section" id="notices">
        <h2>Third-party notices</h2>
        <p>Built with Next.js, React, Three.js, React Three Fiber and GSAP. The shaders adapt Ashima Arts simplex noise. Space Grotesk and JetBrains Mono are distributed under the SIL Open Font License.</p>
        <a href={withBase("/third-party-notices.txt")}>Read licences and notices ↗</a>
      </section>
    </main>
  );
}
