"use client";

import { useRef } from "react";

import { ensureGsapPlugins, gsap } from "@/motion/gsap";
import { useIsomorphicLayoutEffect } from "@/motion/useIsomorphicLayoutEffect";

import styles from "./page.module.css";

/** Architect and the horizontal lines behind it. The lines drift more slowly. */
export function ReformerBackdrop() {
  const linesRef = useRef<HTMLImageElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    ensureGsapPlugins();
    const lines = linesRef.current;
    const figure = figureRef.current;
    if (!lines || !figure) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    const trigger = { trigger: document.body, start: "top top", end: "bottom bottom", scrub: true };
    const linesTween = gsap.to(lines, { y: "-8vh", ease: "none", scrollTrigger: trigger });
    const figureTween = gsap.to(figure, { y: "-42vh", ease: "none", scrollTrigger: trigger });

    return () => {
      linesTween.scrollTrigger?.kill();
      figureTween.scrollTrigger?.kill();
      linesTween.kill();
      figureTween.kill();
    };
  }, []);

  return (
    <div className={styles.reformerField} aria-hidden="true">
      <img
        ref={linesRef}
        className={styles.reformerLines}
        src="/images/xq/architect-lines.svg"
        alt=""
      />
      <div ref={figureRef} className={styles.reformerFigure}>
        <div className={styles.reformerIdle}>
          <img className={styles.reformerArt} src="/images/xq/architect.svg" alt="" />
          <div className={styles.reformerStarDrift}>
            <img className={styles.reformerStar} src="/images/xq/architect-star.svg" alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}
