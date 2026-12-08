"use client";

import styles from "./page.module.css";

/** Sharpie Architect beside the preview headline. Larger than the map figure. */
export function ReformerBackdrop() {
  return (
    <div className={styles.reformerField} aria-hidden="true">
      <div className={styles.reformerFigure}>
        <div className={styles.reformerIdle}>
          <img
            className={styles.reformerVoxels}
            src="/images/xq-preview/sharpie/architect-loop/architect-stopmotion.png"
            alt=""
          />
        </div>
      </div>
    </div>
  );
}
