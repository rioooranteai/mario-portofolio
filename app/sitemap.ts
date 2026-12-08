import type { MetadataRoute } from "next";
import projects from "@/data/projects.json";
import { getAllPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

// Built once at build time, so it works with the static export.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/work", "/about", "/blog", "/contact"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));

  const work = projects.map((p) => ({
    url: `${SITE_URL}/work/${p.slug}`,
  }));

  // Drafts are already left out by getAllPosts in a production build.
  const posts = getAllPosts().map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    ...(p.date ? { lastModified: p.date } : {}),
  }));

  return [...pages, ...work, ...posts];
}
