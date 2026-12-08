import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "../blog.module.css";
import SiteFooter from "@/components/SiteFooter";
import { getAllPosts, getPost, formatDate } from "@/lib/blog";

export function generateStaticParams() {
  const slugs = getAllPosts().map((p) => ({ slug: p.slug }));
  // `output: export` refuses a dynamic route with no pages, so while every post
  // is still a draft, build one placeholder that renders the 404 page.
  return slugs.length > 0 ? slugs : [{ slug: "_empty" }];
}

export const dynamicParams = false;

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: `${post.title} — Mario Rante`,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  return (
    <div className={styles.wrap}>
      <article className={styles.article}>
        <Link href="/blog" className={styles.back}>← All articles</Link>

        <header className={styles.articleHeader}>
          <div className={styles.itemMeta}>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{post.readingMinutes} min read</span>
          </div>
          <h1 className={styles.articleTitle}>{post.title}</h1>
          {post.description && <p className={styles.articleLead}>{post.description}</p>}
          {post.tags.length > 0 && (
            <ul className={styles.tags} role="list">
              {post.tags.map((tag) => (
                <li key={tag} className={styles.tag}>{tag}</li>
              ))}
            </ul>
          )}
        </header>

        {/* Rendered at build time from the author's own Markdown in content/blog. */}
        <div className={styles.prose} dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>

      <SiteFooter />
    </div>
  );
}
