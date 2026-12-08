import type { Metadata } from "next";
import Link from "next/link";
import styles from "./blog.module.css";
import SiteFooter from "@/components/SiteFooter";
import { getAllPosts, formatDate } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog — Mario Rante",
  description: "Articles by riooorante on AI engineering, data analysis and the projects behind them.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <span className={styles.headerEyebrow}>Writing — Notes &amp; articles</span>
          <h1 className={styles.headerTitle}>Blog</h1>
        </div>
        <div className={styles.headerDivider} role="separator" />
      </header>

      <section className={styles.list} aria-label="Articles">
        {posts.length === 0 ? (
          <p className={styles.empty}>The first articles are on their way.</p>
        ) : (
          posts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className={styles.item}>
              <div className={styles.itemMeta}>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span aria-hidden="true">·</span>
                <span>{post.readingMinutes} min read</span>
              </div>
              <h2 className={styles.itemTitle}>{post.title}</h2>
              {post.description && <p className={styles.itemDesc}>{post.description}</p>}
              {post.tags.length > 0 && (
                <ul className={styles.tags} role="list">
                  {post.tags.map((tag) => (
                    <li key={tag} className={styles.tag}>{tag}</li>
                  ))}
                </ul>
              )}
            </Link>
          ))
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
