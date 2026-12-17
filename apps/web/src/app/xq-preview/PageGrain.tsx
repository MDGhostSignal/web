"use client";

import { useEffect, useRef } from "react";

import styles from "./page.module.css";
import { renderBudget } from "./renderBudget";

/** Film grain that reshuffles in place. The layer itself does not move. */
export function PageGrain() {
  const turbulence = useRef<SVGFETurbulenceElement>(null);

  useEffect(() => {
    const node = turbulence.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (renderBudget().low) return;
    const timer = window.setInterval(() => {
      node.setAttribute("seed", String((Math.random() * 1000) | 0));
    }, 180);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <svg className={styles.pageGrain} aria-hidden="true">
      <filter id="xq-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence
          ref={turbulence}
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="4"
          stitchTiles="stitch"
          seed="2"
        />
        <feColorMatrix
          type="matrix"
          values="2.4 0 0 0 -0.7  0 2.4 0 0 -0.7  0 0 2.4 0 -0.7  0 0 0 1 0"
        />
      </filter>
      <rect width="100%" height="100%" filter="url(#xq-grain)" />
    </svg>
  );
}
