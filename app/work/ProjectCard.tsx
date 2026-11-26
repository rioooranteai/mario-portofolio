"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./work.module.css";
import { responsiveImage } from "@/lib/asset";

gsap.registerPlugin(ScrollTrigger);

export interface ProjectCardData {
  slug: string;
  title: string;
  secondaryTitle: string;
  year: string;
  thumbnail: string;
  techStack: string[];
}

function ArrowIcon() {
  return (
    <div className={styles.arrowTag} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <line x1="7" y1="17" x2="17" y2="7" />
        <polyline points="7 7 17 7 17 17" />
      </svg>
    </div>
  );
}

export default function ProjectCard({ project, index }: { project: ProjectCardData; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const isMobile = window.innerWidth <= 768;
    const delay = index % 2 === 1 && !isMobile ? 0.12 : 0;

    // Cards already on screen when the page opens stay as the server rendered
    // them; hiding them here would make them blink out and back in after
    // hydration. Only cards further down start hidden and reveal on scroll.
    const startLine = window.innerHeight * (isMobile ? 0.95 : 0.88);
    const alreadyVisible = el.getBoundingClientRect().top < startLine;

    const ctx = gsap.context(() => {
      if (!alreadyVisible) gsap.set(el, { opacity: 0, y: isMobile ? 30 : 60, scale: 0.98 });

      ScrollTrigger.create({
        trigger: el,
        start: isMobile ? "top 95%" : "top 88%",
        onEnter: () => {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: isMobile ? 0.55 : 0.75,
            delay,
            ease: "power3.out",
          });
        },
        onLeaveBack: () => {
          gsap.to(el, {
            opacity: 0,
            y: isMobile ? 30 : 60,
            scale: 0.98,
            duration: 0.35,
            ease: "power3.in",
          });
        },
        onEnterBack: () => {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            ease: "power3.out",
          });
        },
        onLeave: isMobile
          ? undefined
          : () => {
              gsap.to(el, {
                opacity: 0,
                y: -40,
                scale: 0.96,
                duration: 0.45,
                ease: "power3.in",
              });
            },
      });
    });

    return () => ctx.revert();
  }, [index]);

  return (
    <Link href={`/work/${project.slug}`} className={styles.cardLink}>
      <article
        ref={cardRef}
        className={styles.card}
        aria-label={project.title}
        onTouchStart={() => {}}
      >
        <div className={styles.preview}>
          <div className={styles.previewInner}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              {...responsiveImage(project.thumbnail, "(max-width: 480px) 100vw, 50vw")}
              alt={project.title}
              className={styles.thumbnailImg}
              loading={index < 2 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
            />
          </div>
          <ArrowIcon />
          <span className={styles.yearBadge}>{project.year}</span>
        </div>

        <div className={styles.meta}>
          <h2 className={styles.projectTitle}>{project.secondaryTitle}</h2>
          <div className={styles.tags} role="list" aria-label="Tech stack">
            {project.techStack.map((tech, i) => (
              <span key={tech} role="listitem">
                <span className={styles.tag}>{tech}</span>
                {i < project.techStack.length - 1 && (
                  <span className={styles.tagSep} aria-hidden="true"> /</span>
                )}
              </span>
            ))}
          </div>
        </div>
      </article>
    </Link>
  );
}
