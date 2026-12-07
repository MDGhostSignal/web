"use client";

import { ArchitectVoxels } from "./ArchitectVoxels";
import styles from "./page.module.css";

/** Architect figure beside the preview headline. It stays with the page. */
export function ReformerBackdrop() {
  return (
    <div className={styles.reformerField} aria-hidden="true">
      <div className={styles.reformerFigure}>
        <div className={styles.reformerIdle}>
          <ArchitectVoxels signal />
        </div>
      </div>
    </div>
  );
}
