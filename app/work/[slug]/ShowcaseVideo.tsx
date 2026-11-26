"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./ProjectDetail.module.css";
import { asset, resized } from "@/lib/asset";

interface Props {
  src: string;
  poster: string;
  label: string;
}

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

/** Autoplay only when it will not cost the visitor data or a slow page. */
function canAutoplay(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (conn?.saveData) return false;
  if (conn?.effectiveType && ["slow-2g", "2g", "3g"].includes(conn.effectiveType)) return false;
  return true;
}

/**
 * Muted, looping product film. The video file (several MB) is not requested
 * until the rest of the page has loaded, so it never competes with the page's
 * own text, styles and images. After that it plays only while on screen.
 * People who prefer reduced motion, have Data Saver on or are on a slow
 * connection see the poster and start it themselves with the play button.
 */
export default function ShowcaseVideo({ src, poster, label }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const pausedByUser = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!canAutoplay()) {
      pausedByUser.current = true;
      return;
    }

    let observer: IntersectionObserver | undefined;
    const start = () => {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !pausedByUser.current) {
            video.play().catch(() => {});
          } else if (!entry.isIntersecting) {
            video.pause();
          }
        },
        { threshold: 0.4 }
      );
      observer.observe(video);
    };

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      window.removeEventListener("load", start);
      observer?.disconnect();
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      pausedByUser.current = false;
      video.play().catch(() => {});
    } else {
      pausedByUser.current = true;
      video.pause();
    }
  };

  const openFullscreen = () => {
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!video) return;
    if (video.requestFullscreen) {
      video.requestFullscreen().catch(() => {});
    } else {
      video.webkitEnterFullscreen?.();
    }
    if (video.paused) {
      pausedByUser.current = false;
      video.play().catch(() => {});
    }
  };

  return (
    <figure className={styles.film}>
      <video
        ref={videoRef}
        className={styles.filmVideo}
        src={asset(src)}
        poster={resized(poster, 1920)}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        onClick={openFullscreen}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className={styles.filmToggle}
        onClick={toggle}
        aria-label={playing ? "Pause video" : "Play video"}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
    </figure>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
    </svg>
  );
}
