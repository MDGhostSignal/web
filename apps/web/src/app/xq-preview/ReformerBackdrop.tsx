"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import styles from "./page.module.css";

const MESH_SRC = "/images/xq-preview/statues/meshes/architect.glb";
/**
 * First render aimed the file's +Z at the camera and showed the bun and the
 * back of the cloak. The plate front is the opposite face.
 */
const ASSET_FRONT = new THREE.Vector3(0, 0, -1);
/** --gs-tw-stone-900, the same black as the field. */
const STONE = 0x1c1917;
const FIELD = 0x1c1917;

/**
 * Compass rose in the XY plane. Every point is the same length, the length
 * of the shorter points, with a deep cut back to the center. The slab is thin.
 */
function starGeometry() {
  const shape = new THREE.Shape();
  const spikes = 8;
  const steps = spikes * 2;
  const tipLength = 0.2;
  const inner = 0.028;
  for (let i = 0; i < steps; i += 1) {
    const tip = i % 2 === 0;
    const radius = tip ? tipLength : inner;
    const angle = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.008,
    bevelEnabled: false,
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

/** Upper point on the raised-hand side. Screen left is -X with the camera on +Z. */
function highestOuterPoint(root: THREE.Object3D) {
  const point = new THREE.Vector3();
  const best = new THREE.Vector3();
  let score = Infinity;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    const position = mesh.geometry?.getAttribute("position");
    if (!mesh.isMesh || !position) return;
    for (let i = 0; i < position.count; i += 12) {
      point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
      if (point.y < 0.2) continue;
      if (point.x < score) {
        score = point.x;
        best.copy(point);
      }
    }
  });
  return best;
}

/** Architect mesh beside the preview headline. One GLB, pixel ratio capped, still. */
export function ReformerBackdrop({
  src = MESH_SRC,
  placement = "hero",
  showStar = true,
}: {
  src?: string;
  placement?: "hero" | "center";
  showStar?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    const canvas = renderer.domElement;
    canvas.className = styles.reformerMesh;
    el.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(FIELD);
    scene.fog = new THREE.FogExp2(FIELD, 0.08);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 40);
    camera.position.set(0.2, 0.2, 3.35);
    camera.lookAt(placement === "center" ? 0 : 0.9, 0.05, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.015));
    const pointer = new THREE.PointLight(0xfff6ea, 16, 9, 2);
    pointer.position.set(1.1, 0.5, 1.8);
    scene.add(pointer);
    const pointerTarget = pointer.position.clone();

    const onPointer = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointerTarget.set(x * 2.6 + 0.5, y * 1.45, 1.7);
    };
    window.addEventListener("pointermove", onPointer);

    const pivot = new THREE.Group();
    scene.add(pivot);
    const stone = new THREE.MeshStandardMaterial({
      color: STONE,
      roughness: 0.84,
      metalness: 0.02,
    });
    const star = showStar ? new THREE.Mesh(starGeometry(), stone) : null;
    if (star) scene.add(star);
    const materials: THREE.Material[] = [stone];
    let frame = 0;
    let alive = true;

    const loader = new GLTFLoader();
    loader.load(src, (gltf) => {
      if (!alive) return;
      const root = gltf.scene;
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        if (mesh.geometry) mesh.geometry.computeVertexNormals();
        mesh.material = stone;
      });
      root.quaternion.setFromUnitVectors(ASSET_FRONT, new THREE.Vector3(0, 0, -1));
      // The plate shows her in three-quarter view, face toward the raised hand. Positive yaw brought the chest toward the camera.
      root.rotateY(-Math.PI / 6);
      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      root.position.sub(center);
      root.scale.setScalar(1.476 / Math.max(size.y, 0.001));
      pivot.position.set(placement === "center" ? 0 : 1.45, 0.02, 0);
      pivot.add(root);
      root.updateWorldMatrix(true, true);
      if (star) {
        const hand = highestOuterPoint(root);
        const starScale = 0.92;
        star.scale.setScalar(starScale);
        // The geometry is centered, so lift by one tip and the lower point rests on the hand.
        star.position.set(hand.x, hand.y + 0.2 * starScale, hand.z);
      }
    });

    const resize = () => {
      const width = el.clientWidth || 1;
      const height = el.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    const clock = new THREE.Clock();
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const delta = clock.getDelta();
      if (star) star.rotation.z += delta * 0.045;
      pointer.position.lerp(pointerTarget, 1 - Math.exp(-delta * 8));
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      observer.disconnect();
      materials.forEach((material) => material.dispose());
      star?.geometry.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [src, placement, showStar]);

  return (
    <div className={styles.horizon} aria-hidden="true">
      <div className={styles.roomHost} ref={host} />
    </div>
  );
}
