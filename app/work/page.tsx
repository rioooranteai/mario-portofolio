import type { Metadata } from "next";
import styles from "./work.module.css";
import projects from "@/data/projects.json";
import SiteFooter from "@/components/SiteFooter";
import ProjectCard, { type ProjectCardData } from "./ProjectCard";
import ScrollRefresh from "./ScrollRefresh";

export const metadata: Metadata = {
  alternates: { canonical: "/work" },
};

/** Only the fields a card shows are sent to the browser, not the full write-ups. */
const cards: ProjectCardData[] = projects.map(
  ({ slug, title, secondaryTitle, year, thumbnail, techStack }) => ({
    slug,
    title,
    secondaryTitle,
    year,
    thumbnail,
    techStack,
  }),
);

export default function WorkPage() {
  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <span className={styles.headerEyebrow}>Portfolio — Selected works</span>
          <div className={styles.headerTitleRow}>
            <h1 className={styles.headerTitle}>Work</h1>
          </div>
        </div>
        <div className={styles.headerDivider} role="separator" />
      </header>

      <section className={styles.grid} aria-label="Portfolio projects">
        {cards.map((project, i) => (
          <ProjectCard key={project.slug} project={project} index={i} />
        ))}
      </section>

      <ScrollRefresh />
      <SiteFooter />
    </div>
  );
}
