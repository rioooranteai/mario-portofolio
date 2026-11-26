"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DETECTIONS } from "./detections";

gsap.registerPlugin(ScrollTrigger);

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;


/**
 * Motion for the home page. The markup is rendered on the server (page.tsx);
 * this wrapper only finds the elements by their data attributes and animates
 * them, so the project data never has to ship to the browser.
 */
export default function HomeMotion({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia(rootRef);

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        reduce: "(prefers-reduced-motion: reduce)",
        desktop: "(min-width: 768px)",
      },
      (ctx) => {
        const { motion, desktop } = ctx.conditions as Record<string, boolean>;

        if (!motion) {
          gsap.set("[data-hero]", { autoAlpha: 1 });
          return;
        }

        // One orchestrated page-load sequence
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .fromTo("[data-hero='name']", { yPercent: 105, autoAlpha: 1 }, { yPercent: 0, duration: 1.15 })
          .fromTo(
            "[data-hero='item']",
            { y: 28, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.1 },
            "-=0.6",
          );

        // One scroll moment: 3–4 hours gets struck out, 30 minutes rises in
        gsap
          .timeline({
            scrollTrigger: desktop
              ? { trigger: "[data-impact='section']", start: "top top", end: "+=120%", pin: true, scrub: 0.7 }
              : { trigger: "[data-impact='section']", start: "top 65%", end: "bottom 70%", scrub: 0.7 },
          })
          .fromTo("[data-impact='strike']", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 })
          .fromTo(
            "[data-impact='before']",
            { color: "rgba(244, 242, 238, 0.92)" },
            { color: "rgba(244, 242, 238, 0.28)", ease: "none", duration: 1 },
            0,
          )
          .fromTo("[data-impact='after']", { yPercent: 110 }, { yPercent: 0, ease: "power3.out", duration: 0.8 }, 0.75)
          .fromTo("[data-impact='caption']", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 1.25);

        // Detection box: acquire, type the phrase while confidence climbs, hold, release
        const pick = (name: string) => root.querySelector<HTMLElement>(`[data-detect='${name}']`);
        const box = pick("box");
        const tag = pick("tag");
        const labelEl = pick("label");
        const confEl = pick("conf");
        const textEl = pick("text");

        if (box && tag && labelEl && confEl && textEl) {
          const write = (n: number, phrase: string) => {
            textEl.textContent = n > 0 ? phrase.slice(0, n) : " ";
          };
          const hidden = "rgba(212, 168, 67, 0)";
          const shown = "rgba(212, 168, 67, 1)";
          const detect = gsap.timeline({ repeat: -1, delay: 1.5 });

          DETECTIONS.forEach((d) => {
            const state = { n: 0, c: 0 };
            const typeTime = d.text.length * 0.07;

            detect
              .call(() => {
                labelEl.textContent = d.label;
                confEl.textContent = "0.00";
                write(0, d.text);
              })
              .fromTo(
                box,
                { borderColor: hidden, scale: 1.06 },
                { borderColor: shown, scale: 1, duration: 0.45, ease: "power3.out" },
              )
              .fromTo(tag, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, "<0.1")
              .to(state, {
                n: d.text.length,
                duration: typeTime,
                ease: "none",
                onUpdate: () => write(Math.round(state.n), d.text),
              }, "<")
              .to(state, {
                c: d.conf,
                duration: typeTime + 0.3,
                ease: "power2.out",
                onUpdate: () => {
                  confEl.textContent = state.c.toFixed(2);
                },
              }, "<")
              .to({}, { duration: 2.2 })
              .to(state, {
                n: 0,
                c: 0,
                duration: d.text.length * 0.035,
                ease: "none",
                onUpdate: () => {
                  write(Math.round(state.n), d.text);
                  confEl.textContent = state.c.toFixed(2);
                },
              })
              .to(tag, { autoAlpha: 0, duration: 0.2 }, ">-0.15")
              .to(box, { borderColor: hidden, duration: 0.2 }, "<")
              .to({}, { duration: 0.25 });
          });
        }

        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
