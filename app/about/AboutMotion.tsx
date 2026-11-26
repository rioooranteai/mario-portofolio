"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Scroll motion for the About page: the experience timeline fills with gold
 * as it is read. The page-load sequence (title, eyebrow, divider) is CSS.
 */
export default function AboutMotion({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia(rootRef);

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        const { motion } = ctx.conditions as Record<string, boolean>;

        if (!motion) return;

        // The header's page-load sequence is pure CSS (about.module.css), so
        // it does not wait for this script.

        gsap.fromTo(
          "[data-about='progress']",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-about='timeline']",
              start: "top 65%",
              end: "bottom 65%",
              scrub: 0.6,
            },
          },
        );

        gsap.utils.toArray<HTMLElement>("[data-about='dot']").forEach((dot) => {
          gsap.fromTo(
            dot,
            { backgroundColor: "#0c0c0c", scale: 0.8 },
            {
              backgroundColor: "#d4a843",
              scale: 1,
              duration: 0.35,
              ease: "power2.out",
              scrollTrigger: {
                trigger: dot,
                start: "top 65%",
                toggleActions: "play none none reverse",
              },
            },
          );
        });

        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      },
    );

    return () => mm.revert();
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
