# Security and publication review

Report issues privately to mauryakpsofficial@gmail.com with the affected URL, browser and reproduction steps. Omit credentials, private documents and unnecessary personal information.

The deployment is a static export. Only public configuration belongs in NEXT_PUBLIC variables. GitHub Pages does not use Next server headers. The site does not request microphone permission, send guide queries to a server or use a client API key. Public GitHub activity loads near the feed with a session cache. Repository artwork is available through external links and is not embedded.

Before publishing, run the repository checks and both export checks in CUSTOM_DOMAIN_SETUP.md and HANDOFF.md. Inspect the résumé, third-party notices, GitHub asset permissions and site policies. Pattern checks are limited and cannot guarantee absence of secrets. Rotate exposed credentials at the issuer and remove them from generated output before release.

## Owner review

Confirm rights to publicly display project marks, screenshots and collaborative or internship materials. Do not assume public repository access grants reuse rights. Keep dependency and font notices. No change to the licensing of original work is intended. See the [Indian Copyright Office handbook](https://copyright.gov.in/Documents/Handbook.html) and [GSAP standard licence](https://gsap.com/standard-license/).

Check the treatment of professional correspondence, retention, data requests and GitHub processing with counsel before launch. Applicability and commencement depend on the activity and provisions in force. Review the [DPDP Act](https://www.indiacode.nic.in/bitstream/123456789/22037/1/a2023-22.pdf), [MeitY rules and timeline](https://www.meity.gov.in/documents/act-and-policies/enforcement-timeline-for-the-dpdp-act-2025-gDOxUjMtQWa?pageTitle=Enforcement-Timeline-for-the-DPDP-Act-2025.pdf) and [GitHub Pages logging](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). The site notices are drafts for review, without a legal compliance certification.

V9 media check (14 December 2026) · The 11 linked images resolve to seven repositories under MauryaKandula. CyberNotes has an MIT notice. Angel X has a GPL v3 notice crediting Cue contributors. The profile, DeepGuard, Drive Safe AI and two AIML repositories had no identified SPDX licence in the public listing. Verify individual artwork permissions with the owner, particularly the profile preview, seal and internship plots. Repository-level notices alone cannot establish rights to each asset.

## Resolved in the security follow-up

Repository artwork is linked instead of embedded, removing the unverified image distribution and automatic raw-content requests. Original diagrams remain. Static HTML now carries a hash-based CSP before resources, with objects, frames, inline event handlers and form submission disabled. Inline styles remain allowed for GSAP and React. The local GitHub cache cannot override verified repository destinations. Deployment write permissions are scoped to the deploy job. npm audit found zero known vulnerabilities on 14 December 2026.

GitHub Pages cannot apply this project's Next server headers. CSP frame-ancestors requires an HTTP header and is not enforced by a meta tag. See https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy. The previously exposed external credential still needs revocation at its issuer. No credential value is recorded here. Account ownership and legal rights cannot be certified by code checks.
