"use client";

import { useEffect, useState } from "react";

import styles from "./page.module.css";

/** Character reveal with a caret, the same idea as the Blackwave hero headline. */
export function HeroType({ text, className }: { text: string; className?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setCount(text.length);
      return;
    }
    const start = performance.now() + 480;
    const perChar = 86;
    let shown = 0;
    let frame = 0;
    const tick = (now: number) => {
      const due = Math.max(0, Math.min(text.length, Math.floor((now - start) / perChar)));
      if (due !== shown) {
        shown = due;
        setCount(due);
      }
      if (shown < text.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text]);

  const done = count >= text.length;
  return (
    <h1 className={className}>
      <span className={styles.heroTypeHidden}>{text}</span>
      <span aria-hidden="true">
        {text.slice(0, count)}
        {done ? null : <span className={styles.heroCaret} />}
      </span>
    </h1>
  );
}
