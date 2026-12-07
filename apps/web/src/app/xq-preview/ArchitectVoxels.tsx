"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState, type RefObject } from "react";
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
 * Hero scale and normal scale both use a cube per voxel.
 * Record: docs/XQ_ARCHETYPE_VOXELS.md
 */
export const VOXEL_SCALE = {
  hero: "cube",
  normal: "cube",
} as const satisfies Record<string, VoxelShape>;

type PointerPush = { on: boolean; hold: boolean; x: number; y: number; z: number };

function Mesh({
  cloud,
  look,
  shape = "cube",
  push,
  animate = true,
  packed = false,
}: {
  cloud: Cloud;
  look: HeroLook;
  shape?: VoxelShape;
  push?: RefObject<PointerPush | null>;
  animate?: boolean;
  packed?: boolean;
}) {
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

  const shove = useRef<Float32Array | null>(null);
  const influence = useRef(0);

  useFrame(({ clock }) => {
    const instanced = mesh.current;
    const drift = seeds.current;
    if (!instanced || !drift) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const driftOn = animate && look !== HERO_VOXEL.solid && !reduced;
    const pointer = push?.current;
    if (!driftOn && !pointer) return;
    if (!shove.current || shove.current.length !== cloud.count * 3) shove.current = new Float32Array(cloud.count * 3);
    const offsets = shove.current;
    influence.current += ((pointer?.on ? 1 : 0) - influence.current) * 0.04;
    const time = clock.getElapsedTime();
    const radius = 28;
    const strength = 32;
    for (let i = 0; i < cloud.count; i++) {
      const phase = drift[i * 3];
      const speed = drift[i * 3 + 1];
      const amp = drift[i * 3 + 2];
      const baseX = cloud.positions[i * 3];
      const baseY = cloud.positions[i * 3 + 1];
      const baseZ = cloud.positions[i * 3 + 2];
      let tx = 0;
      let ty = 0;
      let tz = 0;
      if (pointer && influence.current > 0.001) {
        const dx = baseX - pointer.x;
        const dy = baseY - pointer.y;
        const dz = baseZ - pointer.z;
        const dist = Math.hypot(dx, dy, dz) || 0.001;
        const falloff = Math.max(0, 1 - dist / radius);
        const mag = strength * falloff * falloff * influence.current;
        tx = (dx / dist) * mag;
        ty = (dy / dist) * mag;
        tz = (dz / dist) * mag * 0.35;
      }
      const ox = offsets[i * 3] + (tx - offsets[i * 3]) * 0.07;
      const oy = offsets[i * 3 + 1] + (ty - offsets[i * 3 + 1]) * 0.07;
      const oz = offsets[i * 3 + 2] + (tz - offsets[i * 3 + 2]) * 0.07;
      offsets[i * 3] = ox;
      offsets[i * 3 + 1] = oy;
      offsets[i * 3 + 2] = oz;
      dummy.current.position.set(
        baseX + (driftOn ? Math.sin(time * speed + phase) * amp : 0) + ox,
        baseY + (driftOn ? Math.cos(time * speed * 0.75 + phase) * amp : 0) + oy,
        baseZ + (driftOn ? Math.sin(time * speed * 0.55 + phase * 1.4) * amp * 0.65 : 0) + oz,
      );
      dummy.current.updateMatrix();
      instanced.setMatrixAt(i, dummy.current.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
  });

  const size = packed || look !== HERO_VOXEL.dustFine ? CUBE : CUBE * 0.75;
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
  push,
  animate = true,
  packed = false,
}: {
  cloud: Cloud;
  spinStar?: boolean;
  shape?: VoxelShape;
  push?: RefObject<PointerPush | null>;
  animate?: boolean;
  packed?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const starPivot = useRef<THREE.Group>(null);
  const parts = spinStar ? splitStar(cloud) : { body: cloud, star: null, origin: null };

  useFrame(({ clock }) => {
    const node = group.current;
    if (!node || !animate) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.rotation.y = reduced ? 0 : Math.sin(clock.getElapsedTime() * 0.22) * 0.22;
    if (starPivot.current) starPivot.current.rotation.z = reduced ? 0 : clock.getElapsedTime() * 0.35;
  });

  return (
    <group ref={group}>
      <Mesh cloud={parts.body} look={HERO_LOOK} shape={shape} push={push} animate={animate} packed={packed} />
      {parts.star && parts.origin ? (
        <group ref={starPivot} position={parts.origin}>
          <Mesh cloud={parts.star} look={HERO_LOOK} shape={shape} packed={packed} />
        </group>
      ) : null}
    </group>
  );
}

export function LockedHeroStatue({
  cloud,
  spinStar = false,
  shape = "cube",
  push,
}: {
  cloud: Cloud;
  spinStar?: boolean;
  shape?: VoxelShape;
  push?: RefObject<PointerPush | null>;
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
      <DustFigure cloud={cloud} spinStar={spinStar} shape={shape} push={push} />
      {push ? (
        <mesh
          onPointerMove={(event) => {
            const node = group.current;
            const pointer = push.current;
            if (!node || !pointer || pointer.hold) return;
            const local = node.worldToLocal(event.point.clone());
            pointer.on = true;
            pointer.x = local.x;
            pointer.y = local.y;
            pointer.z = local.z;
          }}
          onPointerLeave={() => {
            if (push.current) push.current.on = false;
          }}
        >
          <planeGeometry args={[cloud.reachX * 2.2, cloud.reachY * 2.2]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
}

/**
 * Preview-hero light only. A warm key walks across the dust so each cube
 * shows a face, a cool rim lifts the back of the cloud off the page, and a
 * small ember breathes at the torso.
 */
function HeroSignal() {
  const rake = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const ember = useRef<THREE.PointLight>(null);
  const reduced = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      reduced.current = media.matches;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useFrame(({ clock }) => {
    const t = reduced.current ? 0.8 : clock.getElapsedTime();
    const sweep = Math.sin(t * 0.38);
    const lift = Math.cos(t * 0.31);
    if (rake.current) rake.current.position.set(34 * sweep, 48 + lift * 18, 70);
    if (rim.current) rim.current.position.set(-46, 12 + lift * 16, -28 + sweep * 10);
    if (ember.current) {
      ember.current.intensity = reduced.current ? 70 : 55 + Math.sin(t * 1.4) * 35;
      ember.current.position.set(2, 6 + Math.sin(t * 0.55) * 3, 24);
    }
  });

  return (
    <>
      <hemisphereLight args={["#eef4f2", "#1a2428", 0.55]} />
      <ambientLight intensity={0.12} />
      <directionalLight ref={rake} color="#ffc48a" intensity={2.4} position={[18, 48, 70]} />
      <directionalLight ref={rim} color="#7ed0d4" intensity={1.25} position={[-46, 12, -28]} />
      <directionalLight color="#f7f1e6" intensity={0.35} position={[0, -30, 40]} />
      <pointLight ref={ember} color="#ff7a3c" intensity={70} distance={55} decay={2} position={[2, 6, 24]} />
    </>
  );
}

/** Frames the real voxel bounds inside the canvas. The chest is not the middle of the figure. */
function FitHeroFrame({ cloud }: { cloud: Cloud }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);

  useFrame(() => {
    const narrow = window.matchMedia("(max-width: 1100px)").matches;
    const shortWide = window.matchMedia("(min-width: 700px) and (max-width: 1200px) and (max-height: 920px)").matches;
    if ((!narrow && !shortWide) || size.height < 1) {
      if (camera.fov !== 32 || camera.position.z !== 118) {
        camera.fov = 32;
        camera.position.set(0, 0, 118);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
      }
      return;
    }
    const fit = HERO_HEIGHT / (cloud.reachY * 2);
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < cloud.count; i++) {
      const x = cloud.positions[i * 3];
      const y = cloud.positions[i * 3 + 1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const cx = ((minX + maxX) / 2) * fit;
    const cy = ((minY + maxY) / 2) * fit;
    const halfW = ((maxX - minX) / 2) * fit;
    const halfH = ((maxY - minY) / 2) * fit;
    const aspect = size.width / Math.max(size.height, 1);
    const pad = 1;
    // Short wide screens fill the right-hand half by width, so the figure stands taller. Phones fill the first screen.
    const half = (shortWide ? halfW / aspect : halfH) * pad;
    const fov = (2 * Math.atan(half / 118) * 180) / Math.PI;
    // On short wide screens the star side starts at the halfway line, and the head sits at the top of the screen.
    const lookX = shortWide ? cx - halfW + half * aspect : cx;
    const lookY = shortWide ? cy + halfH - half * 0.92 : cy;
    camera.fov = fov;
    camera.position.set(lookX, lookY, 118);
    camera.lookAt(lookX, lookY, 0);
    camera.updateProjectionMatrix();
  });

  return null;
}

export function ArchitectVoxels({ signal = false }: { signal?: boolean }) {
  const { code } = useHeroFigure();
  const [cloud, setCloud] = useState<Cloud | null>(null);
  const cache = useRef(new Map<string, Cloud>());
  const push = useRef<PointerPush>({ on: false, hold: false, x: 0, y: 0, z: 0 });

  useIsomorphicLayoutEffect(() => {
    let timer = 0;
    const onScroll = () => {
      push.current.hold = true;
      push.current.on = false;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        push.current.hold = false;
      }, 180);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, []);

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
          {signal ? (
            <>
              <HeroSignal />
              <FitHeroFrame cloud={cloud} />
            </>
          ) : (
            <>
              <ambientLight intensity={0.85} />
              <directionalLight position={[40, 60, 80]} intensity={1.6} />
              <directionalLight position={[-50, 10, -30]} intensity={0.45} />
            </>
          )}
          <LockedHeroStatue cloud={cloud} spinStar={code === "X-S-L"} shape={VOXEL_SCALE.hero} push={push} />
        </Canvas>
      ) : null}
    </div>
  );
}
