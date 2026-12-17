import HomeView from "@/ui/HomeView";
import { identity } from "@/data/projects";
import { SITE_URL } from "@/lib/siteConfig";

export default function Page() {
  const profile = {
    "@context": "https://schema.org", "@type": "ProfilePage", url: SITE_URL + "/",
    isPartOf: {
      "@type": "WebSite", "@id": SITE_URL + "/#website", url: SITE_URL + "/",
      name: "Maurya Kandula", alternateName: "MAURYA / ZERO",
    },
    mainEntity: {
      "@type": "Person", "@id": SITE_URL + "/#maurya", name: "Maurya Kandula",
      alternateName: identity.fullName, url: SITE_URL + "/", sameAs: [identity.github],
      affiliation: { "@type": "CollegeOrUniversity", name: identity.university },
      knowsAbout: ["Software engineering", "Full-stack development", "Applied AI", "WebGL"],
    },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profile).replace(/</g, "\\u003c") }} />
    <HomeView />
  </>;
}
