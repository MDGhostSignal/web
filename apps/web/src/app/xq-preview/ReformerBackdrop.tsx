"use client";

import { useRef } from "react";

import { ensureGsapPlugins, gsap } from "@/motion/gsap";
import { useIsomorphicLayoutEffect } from "@/motion/useIsomorphicLayoutEffect";

import { ArchitectVoxels } from "./ArchitectVoxels";
import styles from "./page.module.css";

/** Architect figure. It drifts upward more slowly than the page. */
export function ReformerBackdrop() {
  const figureRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    ensureGsapPlugins();
    const figure = figureRef.current;
    if (!figure) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    const trigger = { trigger: document.body, start: "top top", end: "bottom bottom", scrub: true };
    const figureTween = gsap.to(figure, { y: "-42vh", ease: "none", scrollTrigger: trigger });

    return () => {
      figureTween.scrollTrigger?.kill();
      figureTween.kill();
    };
  }, []);

  return (
    <div className={styles.reformerField} aria-hidden="true">
      <div ref={figureRef} className={styles.reformerFigure}>
        <div className={styles.reformerIdle}>
          <ArchitectVoxels />
        </div>
      </div>
    </div>
  );
}
