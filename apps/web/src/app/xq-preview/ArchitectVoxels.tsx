"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";

import { useIsomorphicLayoutEffect } from "@/motion/useIsomorphicLayoutEffect";

import { buildCloud, VOXEL_SRC, type Cloud } from "./ArchetypeVoxels";
import { useHeroFigure } from "./HeroFigure";
import styles from "./page.module.css";

/** Same sample width as the original hero architect. */
export const HERO_COLS = 225;
/** On-screen height, in the same camera the hero already uses. */
const HERO_HEIGHT = 58;

/** Saved hero looks. `dustFine` is the locked hero look. */
export const HERO_VOXEL = {
  /** Rigid statue, before the dust cloud. */
  solid: "solid",
  /** Each voxel drifts. Full cube size. */
  dust: "dust",
  /** Dust cloud with each cube 25% smaller. */
  dustFine: "dust-fine",
} as const;

type HeroLook = (typeof HERO_VOXEL)[keyof typeof HERO_VOXEL];

/** Locked hero look: dust cloud, voxels at 75% of the solid voxel size. */
export const HERO_LOOK: HeroLook = HERO_VOXEL.dustFine;
const CUBE = 1.05;

function splitStar(cloud: Cloud) {
  const parent = new Int32Array(cloud.count);
  for (let i = 0; i < cloud.count; i++) parent[i] = i;
  const find = (index: number): number => {
    let node = index;
    while (parent[node] !== node) node = parent[node];
    parent[index] = node;
    return node;
  };
  const cell = new Map<string, number>();
  for (let i = 0; i < cloud.count; i++) {
    const x = Math.round(cloud.positions[i * 3]);
    const y = Math.round(cloud.positions[i * 3 + 1]);
    cell.set(`${x},${y}`, i);
  }
  for (let i = 0; i < cloud.count; i++) {
    const x = Math.round(cloud.positions[i * 3]);
    const y = Math.round(cloud.positions[i * 3 + 1]);
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]] as const) {
      const next = cell.get(`${x + dx},${y + dy}`);
      if (next === undefined) continue;
      const a = find(i);
      const b = find(next);
      if (a !== b) parent[a] = b;
    }
  }
  const members = new Map<number, number[]>();
  for (let i = 0; i < cloud.count; i++) {
    const root = find(i);
    const list = members.get(root);
    if (list) list.push(i);
    else members.set(root, [i]);
  }
  let bodyRoot = -1;
  let bodySize = 0;
  members.forEach((list, root) => {
    if (list.length > bodySize) {
      bodySize = list.length;
      bodyRoot = root;
    }
  });
  let starRoot = -1;
  let starY = -Infinity;
  members.forEach((list, root) => {
    if (root === bodyRoot || list.length < 8) return;
    let y = 0;
    for (const index of list) y += cloud.positions[index * 3 + 1];
    y /= list.length;
    if (y > starY) {
      starY = y;
      starRoot = root;
    }
  });
  const bodyIds = members.get(bodyRoot) ?? [];
  const starIds = starRoot === -1 ? [] : members.get(starRoot) ?? [];
  const take = (ids: number[], origin: [number, number, number] | null) => {
    const positions = new Float32Array(ids.length * 3);
    const colors = new Float32Array(ids.length * 3);
    for (let i = 0; i < ids.length; i++) {
      const index = ids[i];
      positions[i * 3] = cloud.positions[index * 3] - (origin ? origin[0] : 0);
      positions[i * 3 + 1] = cloud.positions[index * 3 + 1] - (origin ? origin[1] : 0);
      positions[i * 3 + 2] = cloud.positions[index * 3 + 2] - (origin ? origin[2] : 0);
      colors[i * 3] = cloud.colors[index * 3];
      colors[i * 3 + 1] = cloud.colors[index * 3 + 1];
      colors[i * 3 + 2] = cloud.colors[index * 3 + 2];
    }
    return { positions, colors, count: ids.length, reachX: cloud.reachX, reachY: cloud.reachY };
  };
  let origin: [number, number, number] | null = null;
  if (starIds.length) {
    origin = [0, 0, 0];
    for (const index of starIds) {
      origin[0] += cloud.positions[index * 3];
      origin[1] += cloud.positions[index * 3 + 1];
      origin[2] += cloud.positions[index * 3 + 2];
    }
    origin[0] /= starIds.length;
    origin[1] /= starIds.length;
    origin[2] /= starIds.length;
  }
  return { body: take(bodyIds, null), star: starIds.length ? take(starIds, origin) : null, origin };
}

export type VoxelShape = "cube" | "sphere";

/**
 * Locked archetype depiction.
 * Hero scale is a sphere per voxel. Normal scale is a cube per voxel.
 * Record: docs/XQ_ARCHETYPE_VOXELS.md
 */
export const VOXEL_SCALE = {
  hero: "sphere",
  normal: "cube",
} as const satisfies Record<string, VoxelShape>;

function Mesh({ cloud, look, shape = "cube" }: { cloud: Cloud; look: HeroLook; shape?: VoxelShape }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useRef(new THREE.Object3D());
  const seeds = useRef<Float32Array | null>(null);
  if (!seeds.current || seeds.current.length !== cloud.count * 3) {
    const data = new Float32Array(cloud.count * 3);
    for (let i = 0; i < cloud.count; i++) {
      data[i * 3] = Math.random() * Math.PI * 2;
      data[i * 3 + 1] = 0.25 + Math.random() * 0.55;
      data[i * 3 + 2] = 0.45 + Math.random() * 0.9;
    }
    seeds.current = data;
  }

  useIsomorphicLayoutEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    const color = new THREE.Color();
    for (let i = 0; i < cloud.count; i++) {
      dummy.current.position.set(cloud.positions[i * 3], cloud.positions[i * 3 + 1], cloud.positions[i * 3 + 2]);
      dummy.current.updateMatrix();
      instanced.setMatrixAt(i, dummy.current.matrix);
      color.setRGB(cloud.colors[i * 3], cloud.colors[i * 3 + 1], cloud.colors[i * 3 + 2]);
      instanced.setColorAt(i, color);
    }
    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  }, [cloud]);

  useFrame(({ clock }) => {
    const instanced = mesh.current;
    const drift = seeds.current;
    if (look === HERO_VOXEL.solid || !instanced || !drift) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const time = clock.getElapsedTime();
    for (let i = 0; i < cloud.count; i++) {
      const phase = drift[i * 3];
      const speed = drift[i * 3 + 1];
      const amp = drift[i * 3 + 2];
      dummy.current.position.set(
        cloud.positions[i * 3] + Math.sin(time * speed + phase) * amp,
        cloud.positions[i * 3 + 1] + Math.cos(time * speed * 0.75 + phase) * amp,
        cloud.positions[i * 3 + 2] + Math.sin(time * speed * 0.55 + phase * 1.4) * amp * 0.65,
      );
      dummy.current.updateMatrix();
      instanced.setMatrixAt(i, dummy.current.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
  });

  const size = look === HERO_VOXEL.dustFine ? CUBE * 0.75 : CUBE;
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, cloud.count]}>
      {shape === "sphere" ? (
        <sphereGeometry args={[size / 2, 8, 6]} />
      ) : (
        <boxGeometry args={[size, size, size]} />
      )}
      <meshStandardMaterial roughness={0.62} metalness={0.08} />
    </instancedMesh>
  );
}

/** Dust-fine statue in cloud space. Callers apply their own scale. */
export function DustFigure({
  cloud,
  spinStar = false,
  shape = "cube",
}: {
  cloud: Cloud;
  spinStar?: boolean;
  shape?: VoxelShape;
}) {
  const group = useRef<THREE.Group>(null);
  const starPivot = useRef<THREE.Group>(null);
  const parts = spinStar ? splitStar(cloud) : { body: cloud, star: null, origin: null };

  useFrame(({ clock }) => {
    const node = group.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.rotation.y = reduced ? 0 : Math.sin(clock.getElapsedTime() * 0.22) * 0.22;
    if (starPivot.current) starPivot.current.rotation.z = reduced ? 0 : clock.getElapsedTime() * 0.35;
  });

  return (
    <group ref={group}>
      <Mesh cloud={parts.body} look={HERO_LOOK} shape={shape} />
      {parts.star && parts.origin ? (
        <group ref={starPivot} position={parts.origin}>
          <Mesh cloud={parts.star} look={HERO_LOOK} shape={shape} />
        </group>
      ) : null}
    </group>
  );
}

export function LockedHeroStatue({
  cloud,
  spinStar = false,
  shape = "cube",
}: {
  cloud: Cloud;
  spinStar?: boolean;
  shape?: VoxelShape;
}) {
  const group = useRef<THREE.Group>(null);
  const drag = useRef({ active: false, x: 0, yaw: 0 });

  useFrame(() => {
    const node = group.current;
    if (!node) return;
    node.rotation.y = drag.current.yaw;
  });

  const scale = HERO_HEIGHT / (cloud.reachY * 2);
  return (
    <group
      ref={group}
      scale={scale}
      onPointerDown={(event) => {
        drag.current.active = true;
        drag.current.x = event.clientX;
      }}
      onPointerUp={() => {
        drag.current.active = false;
      }}
      onPointerLeave={() => {
        drag.current.active = false;
      }}
      onPointerMove={(event) => {
        if (!drag.current.active) return;
        drag.current.yaw += (event.clientX - drag.current.x) * 0.005;
        drag.current.x = event.clientX;
      }}
    >
      <DustFigure cloud={cloud} spinStar={spinStar} shape={shape} />
    </group>
  );
}

export function ArchitectVoxels() {
  const { code } = useHeroFigure();
  const [cloud, setCloud] = useState<Cloud | null>(null);
  const cache = useRef(new Map<string, Cloud>());

  useIsomorphicLayoutEffect(() => {
    const cached = cache.current.get(code);
    if (cached) {
      setCloud(cached);
      return;
    }
    let running = true;
    const img = new Image();
    img.onload = () => {
      if (!running) return;
      const next = buildCloud(img, HERO_COLS, 14, 10);
      if (!next) return;
      cache.current.set(code, next);
      setCloud(next);
    };
    img.src = VOXEL_SRC[code];
    return () => {
      running = false;
    };
  }, [code]);

  return (
    <div className={styles.reformerVoxels}>
      {cloud ? (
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
  );
}
