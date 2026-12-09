"use client";

import { useEffect, useRef } from "react";

import styles from "./page.module.css";

/** Half speed on the media clock. Seeking frame by frame is what stutters. */
const RATE = 0.5;

export function HorizonFilm() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const hold = () => {
      if (video.playbackRate !== RATE) video.playbackRate = RATE;
    };

    hold();
    video.addEventListener("loadedmetadata", hold);
    video.addEventListener("play", hold);
    // Chrome resets the rate when a loop jumps back to the start.
    video.addEventListener("seeked", hold);
    return () => {
      video.removeEventListener("loadedmetadata", hold);
      video.removeEventListener("play", hold);
      video.removeEventListener("seeked", hold);
    };
  }, []);

  return (
    <video
      ref={ref}
      className={styles.horizonFilm}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
    >
      <source src="/images/xq-preview/sunrise-v5.mp4" type="video/mp4" />
    </video>
  );
}
