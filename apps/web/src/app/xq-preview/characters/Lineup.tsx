"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useState } from "react";
import * as THREE from "three";

import xq from "@/app/experimental/xq/xq.module.css";
import { ARCHETYPES, type ArchetypeCode } from "@/lib/xq/constants";
import { useIsomorphicLayoutEffect } from "@/motion/useIsomorphicLayoutEffect";

import { buildCloud, VOXEL_SRC, type Cloud } from "../ArchetypeVoxels";
import { HERO_COLS, LockedHeroStatue, VOXEL_SCALE } from "../ArchitectVoxels";
import { GALLERY } from "../PreviewMap";

import styles from "./lineup.module.css";

const HERO_BUILD = { cols: HERO_COLS, depth: 14, thickness: 10 } as const;

/** Rounded tile fills from the original archetype SVGs. */
const TILE: Record<ArchetypeCode, string> = {
  "C-P-C": "#b6d9d9",
  "C-P-L": "#eff5f1",
  "C-S-C": "#ddd8f0",
  "C-S-L": "#fff98d",
  "X-P-C": "#aed9cc",
  "X-P-L": "#fde7d1",
  "X-S-C": "#f3ebd8",
  "X-S-L": "#dae69c",
};
const OVERVIEW_ID = "xq-hero-overview";

const STOPS = [
  ...GALLERY.map((code) => ({
    id: `xq-hero-${code}`,
    label: ARCHETYPES[code].name.replace("The ", ""),
  })),
  { id: OVERVIEW_ID, label: "All eight" },
];

export function CharacterLineup() {
  const [clouds, setClouds] = useState<Partial<Record<ArchetypeCode, Cloud>>>({});
  const [active, setActive] = useState(STOPS[0].id);

  useIsomorphicLayoutEffect(() => {
    let running = true;
    GALLERY.forEach((code) => {
      const img = new Image();
      img.onload = () => {
        if (!running) return;
        const cloud = buildCloud(img, HERO_BUILD.cols, HERO_BUILD.depth, HERO_BUILD.thickness);
        if (!cloud) return;
        setClouds((current) => ({ ...current, [code]: cloud }));
      };
      img.src = VOXEL_SRC[code];
    });
    return () => {
      running = false;
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const nodes = STOPS.map((stop) => document.getElementById(stop.id)).filter(
      (node): node is HTMLElement => node !== null,
    );
    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let best = STOPS[0].id;
        let score = -1;
        STOPS.forEach((stop) => {
          const value = ratios.get(stop.id) ?? 0;
          if (value > score) {
            score = value;
            best = stop.id;
          }
        });
        if (score > 0) setActive(best);
      },
      { threshold: [0.2, 0.45, 0.7] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const ready = GALLERY.every((code) => clouds[code]);
  const ordered = GALLERY.map((code) => ({ code, cloud: clouds[code]! }));

  return (
    <>
      <nav className={styles.nav} aria-label="Characters">
        {STOPS.map((stop) => (
          <a
            key={stop.id}
            href={`#${stop.id}`}
            className={active === stop.id ? `${styles.dot} ${styles.dotCurrent}` : styles.dot}
            aria-label={stop.label}
            aria-current={active === stop.id ? "true" : undefined}
          />
        ))}
      </nav>
      <div className={styles.list}>
        {GALLERY.map((code) => (
          <HeroRow key={code} code={code} cloud={clouds[code] ?? null} />
        ))}
        <Overview clouds={ready ? ordered : null} />
      </div>
    </>
  );
}

function HeroRow({ code, cloud }: { code: ArchetypeCode; cloud: Cloud | null }) {
  const [near, setNear] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const node = document.getElementById(`xq-hero-${code}`);
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "40% 0px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [code]);

  return (
    <article id={`xq-hero-${code}`} className={styles.row}>
      <div className={styles.band} style={{ background: TILE[code] }} aria-hidden="true" />
      <h1 className={`${xq.h1} ${styles.name}`}>{ARCHETYPES[code].name}</h1>
      <div className={styles.figure}>
        {cloud && near ? (
          <Canvas
            gl={{ alpha: true, antialias: true }}
            dpr={1}
            camera={{ position: [0, 0, 118], fov: 32 }}
            style={{ width: "100%", height: "100%" }}
          >
            <ambientLight intensity={0.85} />
            <directionalLight position={[40, 60, 80]} intensity={1.6} />
            <directionalLight position={[-50, 10, -30]} intensity={0.45} />
            <LockedHeroStatue cloud={cloud} spinStar={code === "X-S-L"} shape={VOXEL_SCALE.hero} />
          </Canvas>
        ) : null}
      </div>
    </article>
  );
}

function Overview({ clouds }: { clouds: Array<{ code: ArchetypeCode; cloud: Cloud }> | null }) {
  const [near, setNear] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const node = document.getElementById(OVERVIEW_ID);
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "40% 0px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id={OVERVIEW_ID} className={styles.overview} aria-label="All eight at normal scale">
      <h2 className={styles.overviewTitle}>All eight</h2>
      <div className={styles.stage}>
        {clouds && near ? (
          <Canvas
            gl={{ alpha: true, antialias: true }}
            dpr={1}
            camera={{ position: [0, 0, 220], fov: 32 }}
            style={{ width: "100%", height: "100%" }}
          >
            <OverviewScene clouds={clouds} />
          </Canvas>
        ) : null}
        <div className={styles.names}>
          {GALLERY.map((code) => (
            <p key={code} className={styles.overviewName}>
              {ARCHETYPES[code].name.replace("The ", "")}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

function OverviewScene({ clouds }: { clouds: Array<{ code: ArchetypeCode; cloud: Cloud }> }) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const pitchX = 46;
  const worldW = pitchX * clouds.length;
  const worldH = 78;
  const aspect = size.width / Math.max(size.height, 1);
  const vFov = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
  const dist = (Math.max(worldW / aspect, worldH) / 2 / Math.tan(vFov / 2)) * 1.08;
  camera.position.set(0, 0, dist);
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[40, 60, 80]} intensity={1.6} />
      <directionalLight position={[-50, 10, -30]} intensity={0.45} />
      {clouds.map(({ code, cloud }, index) => (
        <group key={code} position={[(index - (clouds.length - 1) / 2) * pitchX, 4, 0]}>
          <LockedHeroStatue cloud={cloud} spinStar={code === "X-S-L"} shape={VOXEL_SCALE.normal} />
        </group>
      ))}
    </>
  );
}
