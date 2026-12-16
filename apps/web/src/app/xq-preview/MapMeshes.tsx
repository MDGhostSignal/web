"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import type { ArchetypeCode } from "@/lib/xq/constants";

import styles from "./page.module.css";

const MESH: Record<ArchetypeCode, string> = {
  "C-P-C": "/images/xq-preview/statues/meshes/steward-hunyuan.glb",
  "C-P-L": "/images/xq-preview/statues/meshes/shepherd-hunyuan.glb",
  "C-S-C": "/images/xq-preview/statues/meshes/conservator-hunyuan.glb",
  "C-S-L": "/images/xq-preview/statues/meshes/institution-builder-hunyuan.glb",
  "X-P-C": "/images/xq-preview/statues/meshes/artisan-reformer-hunyuan.glb",
  "X-P-L": "/images/xq-preview/statues/meshes/catalyst-hunyuan.glb",
  "X-S-C": "/images/xq-preview/statues/meshes/designer-hunyuan.glb",
  "X-S-L": "/images/xq-preview/statues/meshes/architect-meshy.glb",
};

const CODES = Object.keys(MESH) as ArchetypeCode[];

function starGeometry() {
  const shape = new THREE.Shape();
  const steps = 16;
  for (let i = 0; i < steps; i += 1) {
    const radius = i % 2 === 0 ? 0.2 : 0.028;
    const angle = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: false });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

/** Eight Meshy figures in the map slots. One renderer, scissored into each button. */
export function MapMeshes({
  buttons,
}: {
  buttons: React.RefObject<Map<ArchetypeCode, HTMLButtonElement>>;
}) {
  const host = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = host.current;
    const wrap = canvas?.parentElement;
    if (!canvas || !wrap) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.setScissorTest(true);

    const scene = new THREE.Scene();
    const stone = new THREE.MeshStandardMaterial({
      color: 0x25262c,
      roughness: 0.84,
      metalness: 0.02,
    });
    scene.add(new THREE.AmbientLight(0xbdbdbd, 0.14));
    const camera = new THREE.PerspectiveCamera(34, 2 / 3, 0.05, 40);

    const slots = CODES.map((code, index) => {
      const group = new THREE.Group();
      group.position.set(index * 12, 0, 0);
      scene.add(group);
      const light = new THREE.PointLight(0xbdbdbd, 22, 9, 2);
      light.position.set(index * 12 + 0.8, 0.45, 1.8);
      scene.add(light);
      const star =
        code === "X-S-L" ? new THREE.Mesh(starGeometry(), stone) : null;
      if (star) {
        star.scale.setScalar(0.92);
        group.add(star);
      }
      return { code, group, star };
    });

    let alive = true;
    const loader = new GLTFLoader();
    const queue = [...slots];
    const loadNext = () => {
      const slot = queue.shift();
      if (!slot || !alive) return;
      loader.load(MESH[slot.code], (gltf) => {
        if (!alive) return;
        const root = gltf.scene;
        root.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.geometry?.computeVertexNormals();
          mesh.material = stone;
        });
        root.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, -1));
        root.rotateY(-Math.PI / 6);
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        root.position.sub(center);
        root.scale.setScalar(1.55 / Math.max(size.y, 0.001));
        slot.group.add(root);
        root.updateWorldMatrix(true, true);
        if (slot.star) {
          const hand = new THREE.Vector3();
          const best = new THREE.Vector3();
          let score = Infinity;
          root.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            const position = mesh.geometry?.getAttribute("position");
            if (!mesh.isMesh || !position) return;
            for (let i = 0; i < position.count; i += 12) {
              hand.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
              if (hand.y < slot.group.position.y + 0.2) continue;
              if (hand.x < score) {
                score = hand.x;
                best.copy(hand);
              }
            }
          });
          slot.group.updateWorldMatrix(true, false);
          const local = slot.group.worldToLocal(best.clone());
          slot.star.position.set(local.x, local.y + 0.18, local.z);
        }
        loadNext();
      });
    };
    loadNext();

    let frame = 0;
    const clock = new THREE.Clock();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const delta = clock.getDelta();
      const width = wrap.clientWidth || 1;
      const height = wrap.clientHeight || 1;
      renderer.setSize(width, height, false);
      const ratio = renderer.getPixelRatio();
      const bounds = canvas.getBoundingClientRect();
      renderer.autoClear = false;
      renderer.setScissorTest(true);
      renderer.setViewport(0, 0, width * ratio, height * ratio);
      renderer.setScissor(0, 0, width * ratio, height * ratio);
      renderer.clear();
      for (const slot of slots) {
        const button = buttons.current?.get(slot.code);
        if (!button) continue;
        const rect = button.getBoundingClientRect();
        const x = (rect.left - bounds.left) * ratio;
        const y = (bounds.bottom - rect.bottom) * ratio;
        const w = rect.width * ratio;
        const h = rect.height * ratio;
        if (w < 2 || h < 2) continue;
        renderer.setViewport(x, y, w, h);
        renderer.setScissor(x, y, w, h);
        camera.aspect = rect.width / rect.height;
        camera.position.set(slot.group.position.x, 0.05, 3.2);
        camera.lookAt(slot.group.position.x, 0.02, 0);
        camera.updateProjectionMatrix();
        if (!reduced) {
          const cycle = clock.elapsedTime * ((Math.PI * 2) / 36);
          slot.group.rotation.y = Math.sin(cycle) * ((20 * Math.PI) / 180);
        }
        if (slot.star && !reduced) slot.star.rotation.z += delta * 0.045;
        renderer.render(scene, camera);
      }
    };
    draw();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      stone.dispose();
      slots.forEach((slot) => slot.star?.geometry.dispose());
      renderer.dispose();
    };
  }, [buttons]);

  return <canvas ref={host} className={styles.mapMesh} aria-hidden="true" />;
}
