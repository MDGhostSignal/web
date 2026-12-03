"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";

import { useIsomorphicLayoutEffect } from "@/motion/useIsomorphicLayoutEffect";

import { buildCloud, type Cloud } from "../ArchetypeVoxels";
import styles from "./cloud-field.module.css";

const MARK = "/images/brand/ghostsignal-logo.svg";
/** Same cube the dust-fine characters use, in sample space. */
const CUBE = 1.05 * 0.75;

function Mark({ cloud }: { cloud: Cloud }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const dummy = useRef(new THREE.Object3D());
  const drift = useRef<Float32Array | null>(null);
  if (!drift.current || drift.current.length !== cloud.count * 3) {
    const data = new Float32Array(cloud.count * 3);
    let state = 11;
    const next = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    for (let i = 0; i < cloud.count; i++) {
      data[i * 3] = next() * Math.PI * 2;
      data[i * 3 + 1] = 0.25 + next() * 0.55;
      data[i * 3 + 2] = 0.45 + next() * 0.9;
    }
    drift.current = data;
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

  const scale = 13 / (cloud.reachY * 2);

  useFrame(({ clock }) => {
    const node = group.current;
    const instanced = mesh.current;
    const seeds = drift.current;
    if (!node || !instanced || !seeds) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const time = reduced ? 0 : clock.getElapsedTime();
    node.rotation.y = Math.sin(time * 0.22) * 0.22;
    node.position.x = 9 + Math.sin(time * 0.15) * 0.6;
    if (reduced) return;
    for (let i = 0; i < cloud.count; i++) {
      const phase = seeds[i * 3];
      const speed = seeds[i * 3 + 1];
      const amp = seeds[i * 3 + 2];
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

  return (
    <group ref={group} scale={scale} position={[9, 0, 0]}>
      <instancedMesh ref={mesh} args={[undefined, undefined, cloud.count]}>
        <boxGeometry args={[CUBE, CUBE, CUBE]} />
        <meshStandardMaterial roughness={0.62} metalness={0.08} />
      </instancedMesh>
    </group>
  );
}

export function VoxelCloudField() {
  const [cloud, setCloud] = useState<Cloud | null>(null);

  useIsomorphicLayoutEffect(() => {
    const img = new Image();
    img.onload = () => {
      const next = buildCloud(img, 96, 8, 5);
      if (next) setCloud(next);
    };
    img.src = MARK;
  }, []);

  return (
    <div className={styles.field} aria-hidden="true">
      {cloud ? (
        <Canvas
          gl={{ alpha: true, antialias: true }}
          dpr={1}
          camera={{ position: [0, 0, 28], fov: 32 }}
          style={{ width: "100%", height: "100%" }}
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[30, 40, 50]} intensity={1.45} />
          <directionalLight position={[-20, 8, -10]} intensity={0.35} />
          <Mark cloud={cloud} />
        </Canvas>
      ) : null}
    </div>
  );
}
