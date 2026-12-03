"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useState } from "react";
import * as THREE from "three";

import { ARCHETYPES, type ArchetypeCode } from "@/lib/xq/constants";
import { useIsomorphicLayoutEffect } from "@/motion/useIsomorphicLayoutEffect";

import { buildCloud, VOXEL_SRC, type Cloud } from "../ArchetypeVoxels";
import { HERO_COLS, LockedHeroStatue } from "../ArchitectVoxels";
import { GALLERY } from "../PreviewMap";
import styles from "./lineup.module.css";

const HERO_BUILD = { cols: HERO_COLS, depth: 14, thickness: 10 } as const;

export function CharacterLineup() {
  const [clouds, setClouds] = useState<Array<{ code: ArchetypeCode; cloud: Cloud }> | null>(null);

  useIsomorphicLayoutEffect(() => {
    let running = true;
    Promise.all(
      GALLERY.map(
        (code) =>
          new Promise<{ code: ArchetypeCode; cloud: Cloud } | null>((resolve) => {
            const img = new Image();
            img.onload = () => {
              const cloud = buildCloud(img, HERO_BUILD.cols, HERO_BUILD.depth, HERO_BUILD.thickness);
              resolve(cloud ? { code, cloud } : null);
            };
            img.onerror = () => resolve(null);
            img.src = VOXEL_SRC[code];
          }),
      ),
    ).then((loaded) => {
      if (!running) return;
      const ready = loaded.filter((item): item is { code: ArchetypeCode; cloud: Cloud } => item !== null);
      if (ready.length === GALLERY.length) setClouds(ready);
    });
    return () => {
      running = false;
    };
  }, []);

  return (
    <div className={styles.stage}>
      {clouds ? (
        <Canvas
          gl={{ alpha: true, antialias: true }}
          dpr={1}
          camera={{ position: [0, 0, 220], fov: 32 }}
          style={{ width: "100%", height: "100%" }}
        >
          <LineupScene clouds={clouds} />
        </Canvas>
      ) : null}
      <div className={styles.names}>
        {GALLERY.map((code) => (
          <p key={code} className={styles.name}>
            {ARCHETYPES[code].name.replace("The ", "")}
          </p>
        ))}
      </div>
    </div>
  );
}

function LineupScene({ clouds }: { clouds: Array<{ code: ArchetypeCode; cloud: Cloud }> }) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const pitchX = 46;
  const pitchY = 78;
  const worldW = pitchX * 4;
  const worldH = pitchY * 2;
  const aspect = size.width / Math.max(size.height, 1);
  const vFov = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
  const dist = Math.max(worldW / aspect, worldH) / 2 / Math.tan(vFov / 2) * 1.08;
  camera.position.set(0, 0, dist);
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[40, 60, 80]} intensity={1.6} />
      <directionalLight position={[-50, 10, -30]} intensity={0.45} />
      {clouds.map(({ code, cloud }, index) => {
        const col = index % 4;
        const row = Math.floor(index / 4);
        return (
          <group key={code} position={[(col - 1.5) * pitchX, (0.5 - row) * pitchY, 0]}>
            <LockedHeroStatue cloud={cloud} spinStar={code === "X-S-L"} />
          </group>
        );
      })}
    </>
  );
}
