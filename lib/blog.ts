import fs from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { asset } from "./asset";

/**
 * Blog posts are Markdown files in content/blog/. The file name (without .md)
 * is the URL slug. Each file starts with a front matter block:
 *
 *   ---
 *   title: My article
 *   date: 2026-12-02
 *   description: One sentence shown on the blog list.
 *   tags: AI, RAG
 *   draft: false
 *   ---
 *
 * Posts with `draft: true` show in `npm run dev` only, not in the deployed site.
 */
const POSTS_DIR = path.join(process.cwd(), "content", "blog");

export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  readingMinutes: number;
};

export type Post = PostMeta & { html: string };

// Paths that start with "/" (e.g. /images/blog/x.jpg) get the site's basePath.
const markdown = new Marked({
  gfm: true,
  walkTokens(token) {
    if ((token.type === "image" || token.type === "link") && token.href.startsWith("/")) {
      token.href = asset(token.href);
    }
  },
});

function parseFrontMatter(raw: string) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const data: Record<string, string> = {};
  if (!match) return { data, body: raw };
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    const key = line.slice(0, i).trim();
    const value = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
    data[key] = value;
  }
  return { data, body: raw.slice(match[0].length) };
}

function readPost(file: string): Post | null {
  const slug = file.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
  const { data, body } = parseFrontMatter(raw);
  // Drafts show up in `npm run dev` so you can preview them, never in the build.
  if (data.draft === "true" && process.env.NODE_ENV === "production") return null;

  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: data.title || slug,
    date: data.date || "",
    description: data.description || "",
    tags: (data.tags || "")
      .replace(/^\[|\]$/g, "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    readingMinutes: Math.max(1, Math.round(words / 200)),
    html: markdown.parse(body, { async: false }) as string,
  };
}

/** All published posts, newest first. */
export function getAllPosts(): Post[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map(readPost)
    .filter((p): p is Post => p !== null)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

/** "2026-12-02" -> "2 December 2026" */
export function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
