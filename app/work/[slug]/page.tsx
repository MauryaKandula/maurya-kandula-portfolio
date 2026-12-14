import type { Metadata } from "next";
import { pageMeta } from "@/lib/siteConfig";
import { notFound } from "next/navigation";
import { caseStudies, caseStudySlugs } from "@/content";
import CaseStudyView from "@/ui/CaseStudyView";

export function generateStaticParams() {
  return caseStudySlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies[slug];
  if (!study) return { title: "Case Study Not Found — Maurya Kandula" };
  return pageMeta("/work/" + slug, study.title + " — Technical Case Study", study.overview);
}

export default async function WorkSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = caseStudies[slug];
  if (!study) notFound();
  return <CaseStudyView study={study} />;
}
