import type { Metadata } from "next";
import projects from "@/data/projects.json";
import { notFound } from "next/navigation";
import { OG_IMAGE } from "@/lib/site";
import ProjectDetail from "./ProjectDetail";
import { ProjectData } from "./ProjectDetail";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};

  const title = `${project.secondaryTitle} | Mario Rante`;
  // seoDescription is optional, for projects whose first sentence is too long
  // for a search snippet (about 155 characters).
  const description =
    ("seoDescription" in project ? project.seoDescription : undefined) ??
    describe(project.overview, project.techStack);
  const url = `/work/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // A page's openGraph replaces the layout's whole, so the card is set again here.
    openGraph: { title, description, url, type: "article", images: [OG_IMAGE] },
  };
}

/**
 * Search snippet for a project, taken from its write-up so it never drifts.
 * The first sentence of the overview, then the first three tools it was built with.
 * "ArgosAI is a competitive intelligence web app for … teams. Built with FastAPI, LangGraph and ChromaDB."
 */
function describe(overview: string, techStack: string[]): string {
  const first = overview.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? overview;
  const tools = techStack.slice(0, 3);
  if (tools.length === 0) return first;
  const list = tools.length === 1 ? tools[0] : `${tools.slice(0, -1).join(", ")} and ${tools.at(-1)}`;
  return `${first} Built with ${list}.`;
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  return <ProjectDetail project={project as ProjectData} />;
}