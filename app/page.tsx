import Link from "next/link";
import styles from "./page.module.css";
import projects from "@/data/projects.json";
import { responsiveImage } from "@/lib/asset";
import SiteFooter from "@/components/SiteFooter";
import { gmailComposeUrl } from "@/data/profile";
import HomeMotion from "./HomeMotion";
import { DETECTIONS } from "./detections";

const FEATURED = ["safana", "argos", "leafscan"];

const AREAS = [
  {
    name: "Computer vision",
    text: "Detection and OCR models trained on custom datasets, then shipped behind an API someone can actually use. Face liveness is in progress.",
    projects: ["safana", "leafscan", "veriface"],
  },
  {
    name: "Language & retrieval",
    text: "LLM pipelines, RAG and NL-to-SQL that answer questions from documents without making the numbers up.",
    projects: ["argos", "valemart", "pemini", "pocketly"],
  },
  {
    name: "Data & analytics",
    text: "Dashboards and models that explain why a number moved and who should act on it.",
    projects: ["ibm-hr-attrition-dashboard"],
  },
  {
    name: "Software & apps",
    text: "Web and mobile apps built around how people actually work, from QR-driven workflows on a factory floor to an Android app on live APIs.",
    projects: ["material-tracker", "cosmic-chronicle"],
  },
];

export default function HomePage() {
  const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
  const featured = FEATURED.map((slug) => projects.find((p) => p.slug === slug)).filter(
    (p): p is (typeof projects)[number] => Boolean(p),
  );

  return (
    <HomeMotion className={styles.page}>
      <noscript>
        <style>{"[data-hero]{visibility:visible!important}"}</style>
      </noscript>
      <main>
        <section className={styles.hero}>
          <h1 className={styles.name}>
            <span className={styles.nameLine} data-hero="name">Mario Rante.</span>
          </h1>

          <p className={styles.build} data-hero="item">
            <span className={styles.srOnly}>
              I build computer vision systems, LLM pipelines, retrieval systems and data dashboards.
            </span>
            <span aria-hidden="true" className={styles.buildVisual}>
              <span className={styles.buildLead}>I build</span>{" "}
              <span data-detect="box" className={styles.detect}>
                <span data-detect="tag" className={styles.detectTag}>
                  <span data-detect="label">{DETECTIONS[0].label}</span>{" "}
                  <span data-detect="conf">{DETECTIONS[0].conf.toFixed(2)}</span>
                </span>
                <span data-detect="text" className={styles.detectText}>
                  {DETECTIONS[0].text}
                </span>
                <span className={styles.cursor} />
              </span>
            </span>
          </p>

          <p className={styles.intro} data-hero="item">
            AI engineer and data analyst based in Makassar. Most recently a software
            engineer intern at OPPO, and before that an AI engineer intern at Telkom
            Indonesia.
          </p>

          <div className={styles.actions} data-hero="item">
            <Link href="/work" className={styles.btnPrimary}>
              View my work
            </Link>
            <a
              href={gmailComposeUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.textLink}
            >
              Email me
            </a>
          </div>
        </section>

        <section className={styles.selected} aria-labelledby="selected-work">
          <div className={styles.selectedHead}>
            <h2 id="selected-work" className={styles.sectionTitle}>Selected work</h2>
            <Link href="/work" className={styles.textLink}>
              All projects
            </Link>
          </div>

          <ul className={styles.projects}>
            {featured.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`} className={styles.project}>
                  <span className={styles.thumb}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      {...responsiveImage(p.thumbnail, "(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw")}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </span>
                  <span className={styles.projectName}>{p.title}</span>
                  <span className={styles.projectMeta}>
                    {p.category}, {p.year}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.impact} data-impact="section" aria-labelledby="impact-lead">
          <p id="impact-lead" className={styles.impactLead}>
            At Telkom Indonesia, checking a single document ticket by hand took
          </p>
          <p className={styles.impactFigures}>
            <span className={styles.before} data-impact="before">
              3–4 hours
              <span className={styles.strike} data-impact="strike" aria-hidden="true" />
            </span>
            <span className={styles.afterMask}>
              <span className={styles.after} data-impact="after">
                <span className={styles.srOnly}>now </span>about 30 minutes
              </span>
            </span>
          </p>
          <p className={styles.impactCaption} data-impact="caption">
            That changed with komo.ai, the LLM document checker I designed and shipped
            during my internship. The same team now spends minutes, not hours, on each
            ticket.
          </p>
        </section>

        <section className={styles.areas} aria-labelledby="areas-title">
          <h2 id="areas-title" className={styles.sectionTitle}>What I work on</h2>
          <ul className={styles.areaList}>
            {AREAS.map((area) => (
              <li key={area.name} className={styles.area}>
                <h3 className={styles.areaName}>{area.name}</h3>
                <p className={styles.areaText}>{area.text}</p>
                <ul className={styles.areaProjects} aria-label={`${area.name} projects`}>
                  {area.projects.map((slug) => {
                    const p = bySlug(slug);
                    if (!p) return null;
                    return (
                      <li key={slug}>
                        <Link href={`/work/${slug}`} className={styles.areaLink}>
                          {p.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter />
    </HomeMotion>
  );
}
