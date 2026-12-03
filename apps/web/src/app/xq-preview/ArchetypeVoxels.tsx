"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";

import { useIsomorphicLayoutEffect } from "@/motion/useIsomorphicLayoutEffect";

import { ARCHETYPES, type ArchetypeCode } from "@/lib/xq/constants";

import styles from "./page.module.css";
import { EMBODIES, GALLERY, TipCard, useTip } from "./PreviewMap";

/**
 * Saved grid sample width. Voxel count grows with the square of the width, so this
 * is the hero width divided by √2: about half as many voxels as the hero.
 */
export const GRID_COLS = Math.round(225 / Math.SQRT2);
/** Map figures. Half the voxel count of the saved grid version. */
export const MAP_COLS = Math.round(GRID_COLS / Math.SQRT2);
const COLS = GRID_COLS;
const DEPTH_LIMIT = 10;

export const VOXEL_SRC: Record<(typeof GALLERY)[number], string> = {
  "C-P-C": "/images/xq-preview/voxels/steward.svg",
  "C-P-L": "/images/xq-preview/voxels/shepherd.svg",
  "C-S-C": "/images/xq-preview/voxels/conservator.svg",
  "C-S-L": "/images/xq-preview/voxels/institution-builder.svg",
  "X-P-C": "/images/xq-preview/voxels/artisan-reformer.svg",
  "X-P-L": "/images/xq-preview/voxels/catalyst.svg",
  "X-S-C": "/images/xq-preview/voxels/designer.svg",
  "X-S-L": "/images/xq-preview/voxels/architect.svg",
};

export type Cloud = {
  positions: Float32Array;
  colors: Float32Array;
  count: number;
  reachX: number;
  reachY: number;
};

function quantize(channel: number) {
  return Math.round(channel / 16) * 16;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(src));
    img.src = src;
  });
}

/** One solid voxel volume. Same mask and edge-depth as the hero architect. */
export function buildCloud(img: HTMLImageElement, cols = COLS, depthLimit = DEPTH_LIMIT, thickness = 6): Cloud | null {
  const rows = Math.max(1, Math.round(cols * (img.naturalHeight / img.naturalWidth)));
  const sample = document.createElement("canvas");
  sample.width = cols;
  sample.height = rows;
  const ctx = sample.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, cols, rows);
  const pixels = ctx.getImageData(0, 0, cols, rows).data;
  const solid = new Uint8Array(cols * rows);
  for (let i = 0; i < solid.length; i++) {
    const p = i * 4;
    const ink = pixels[p + 3] > 48 && !(pixels[p] > 242 && pixels[p + 1] > 242 && pixels[p + 2] > 242);
    solid[i] = ink ? 1 : 0;
  }

  // Enclosed gaps, such as the light opening in the Shepherd's chest, are inside the body.
  const outside = new Uint8Array(solid.length);
  const queue: number[] = [];
  for (let x = 0; x < cols; x++) {
    if (!solid[x]) queue.push(x);
    const bottom = (rows - 1) * cols + x;
    if (!solid[bottom]) queue.push(bottom);
  }
  for (let y = 0; y < rows; y++) {
    const left = y * cols;
    const right = left + cols - 1;
    if (!solid[left]) queue.push(left);
    if (!solid[right]) queue.push(right);
  }
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const id = queue[cursor];
    if (outside[id] || solid[id]) continue;
    outside[id] = 1;
    const x = id % cols;
    if (x > 0) queue.push(id - 1);
    if (x < cols - 1) queue.push(id + 1);
    if (id >= cols) queue.push(id - cols);
    if (id < solid.length - cols) queue.push(id + cols);
  }
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const id = y * cols + x;
      if (solid[id] || outside[id]) continue;
      let found = false;
      for (let ring = 1; ring <= 24 && !found; ring++) {
        for (let dy = -ring; dy <= ring && !found; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= rows) continue;
          const dx = ring - Math.abs(dy);
          const candidates = dx === 0 ? [x] : [x - dx, x + dx];
          for (const nx of candidates) {
            if (nx < 0 || nx >= cols) continue;
            const nid = ny * cols + nx;
            if (!solid[nid]) continue;
            const np = nid * 4;
            const p = id * 4;
            pixels[p] = pixels[np];
            pixels[p + 1] = pixels[np + 1];
            pixels[p + 2] = pixels[np + 2];
            pixels[p + 3] = 255;
            found = true;
            break;
          }
        }
      }
      solid[id] = 1;
    }
  }

  const depth = new Float32Array(solid.length);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const id = y * cols + x;
      if (!solid[id]) continue;
      let best = depthLimit;
      for (let ring = 1; ring <= depthLimit && ring < best; ring++) {
        let edge = false;
        for (let dy = -ring; dy <= ring && !edge; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= rows) {
            edge = true;
            break;
          }
          const dx = ring - Math.abs(dy);
          const left = x - dx;
          const right = x + dx;
          if (left < 0 || right >= cols || !solid[ny * cols + left] || !solid[ny * cols + right]) edge = true;
        }
        if (edge) best = ring;
      }
      depth[id] = best / depthLimit;
    }
  }

  let count = 0;
  for (let i = 0; i < solid.length; i++) if (solid[i]) count++;
  if (!count) return null;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  let cursor = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const id = y * cols + x;
      if (!solid[id]) continue;
      const p = id * 4;
      positions[cursor * 3] = x - cols / 2;
      positions[cursor * 3 + 1] = rows / 2 - y;
      positions[cursor * 3 + 2] = depth[id] * thickness - thickness / 2;
      colors[cursor * 3] = quantize(pixels[p]) / 255;
      colors[cursor * 3 + 1] = quantize(pixels[p + 1]) / 255;
      colors[cursor * 3 + 2] = quantize(pixels[p + 2]) / 255;
      cursor++;
    }
  }

  let loX = Infinity;
  let hiX = -Infinity;
  let loY = Infinity;
  let hiY = -Infinity;
  for (let i = 0; i < count; i++) {
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    if (x < loX) loX = x;
    if (x > hiX) hiX = x;
    if (y < loY) loY = y;
    if (y > hiY) hiY = y;
  }
  const span = hiY - loY || 1;
  const bandHi = hiY - span * 0.22;
  const bandLo = hiY - span * 0.4;
  const chestXs: number[] = [];
  for (let i = 0; i < count; i++) {
    const y = positions[i * 3 + 1];
    if (y < bandLo || y > bandHi) continue;
    chestXs.push(positions[i * 3]);
  }
  chestXs.sort((a, b) => a - b);
  const chestX = chestXs.length ? chestXs[chestXs.length >> 1] : (loX + hiX) / 2;
  const chestY = hiY - span * 0.3;
  let reachX = 1;
  let reachY = 1;
  for (let i = 0; i < count; i++) {
    positions[i * 3] -= chestX;
    positions[i * 3 + 1] -= chestY;
    reachX = Math.max(reachX, Math.abs(positions[i * 3]));
    reachY = Math.max(reachY, Math.abs(positions[i * 3 + 1]));
  }
  return { positions, colors, count, reachX, reachY };
}

function Figure({ cloud }: { cloud: Cloud }) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.InstancedMesh>(null);

  useIsomorphicLayoutEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < cloud.count; i++) {
      dummy.position.set(cloud.positions[i * 3], cloud.positions[i * 3 + 1], cloud.positions[i * 3 + 2]);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
      color.setRGB(cloud.colors[i * 3], cloud.colors[i * 3 + 1], cloud.colors[i * 3 + 2]);
      instanced.setColorAt(i, color);
    }
    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  }, [cloud]);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    group.current.rotation.y = reduced ? 0 : Math.sin(clock.getElapsedTime() * 0.22) * 0.08;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[undefined, undefined, cloud.count]}>
        <boxGeometry args={[1.05, 1.05, 1.05]} />
        <meshStandardMaterial roughness={0.62} metalness={0.08} />
      </instancedMesh>
    </group>
  );
}

function GridScene({ clouds, active }: { clouds: Cloud[]; active: ArchetypeCode | null }) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const aspect = size.width / Math.max(size.height, 1);
  const worldW = 4;
  const worldH = worldW / Math.max(aspect, 0.2);
  const persp = camera as THREE.PerspectiveCamera;
  const vFov = (persp.fov * Math.PI) / 180;
  persp.aspect = aspect;
  persp.position.set(0, 0, (worldH / 2 / Math.tan(vFov / 2)) * 1.06);
  persp.near = 0.1;
  persp.far = 80;
  persp.updateProjectionMatrix();

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[40, 60, 80]} intensity={1.6} />
      <directionalLight position={[-50, 10, -30]} intensity={0.45} />
      {clouds.map((cloud, index) => {
        const col = index % 4;
        const row = Math.floor(index / 4);
        const pitchX = 1;
        const pitchY = worldH / 2;
        const scale = Math.min((pitchX * 0.8) / (cloud.reachX * 2), (pitchY * 0.9) / (cloud.reachY * 2));
        const lifted = active === GALLERY[index];
        return (
          <group
            key={GALLERY[index]}
            position={[(col - 1.5) * pitchX, (0.5 - row) * pitchY + (lifted ? pitchY * 0.03 : 0), 0]}
            scale={scale}
          >
            <Figure cloud={cloud} />
          </group>
        );
      })}
    </>
  );
}

/** The eight voxel characters, in the slot the illustration grid used. */
export function ArchetypeVoxelGrid() {
  const [clouds, setClouds] = useState<Cloud[] | null>(null);
  const { hover, show, hide } = useTip();

  useIsomorphicLayoutEffect(() => {
    let running = true;
    Promise.all(GALLERY.map((code) => loadImage(VOXEL_SRC[code])))
      .then((images) => {
        if (!running) return;
        const next = images.map((image) => buildCloud(image)).filter((cloud): cloud is Cloud => cloud !== null);
        if (next.length === GALLERY.length) setClouds(next);
      })
      .catch(() => {});
    return () => {
      running = false;
    };
  }, []);

  return (
    <div className={styles.voxelStage}>
      {clouds ? (
        <Canvas
          gl={{ alpha: true, antialias: true }}
          camera={{ position: [0, 0, 8], fov: 32, near: 0.1, far: 80 }}
          dpr={[1, 1.25]}
        >
          <GridScene clouds={clouds} active={hover?.code ?? null} />
        </Canvas>
      ) : null}
      <div className={styles.voxelHits}>
        {GALLERY.map((code) => {
          const archetype = ARCHETYPES[code];
          return (
            <button
              key={code}
              type="button"
              className={styles.voxelHit}
              aria-label={`${archetype.name}. ${archetype.tagline} ${EMBODIES[code]}`}
              onPointerEnter={(event) => show(code, event.clientX, event.clientY)}
              onPointerMove={(event) => show(code, event.clientX, event.clientY)}
              onPointerLeave={() => hide(code)}
              onFocus={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                show(code, rect.right, rect.top);
              }}
              onBlur={() => hide(code)}
            />
          );
        })}
      </div>
      {hover ? <TipCard tip={hover} /> : null}
    </div>
  );
}
