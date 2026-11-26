"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Recalculates scroll positions once the cards have mounted. Each card
 * cleans up its own ScrollTrigger, so nothing global is killed on unmount.
 */
export default function ScrollRefresh() {
  useEffect(() => {
    ScrollTrigger.refresh();
  }, []);
  return null;
}
