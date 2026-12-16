"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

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

/**
 * Grain over the whole frame, and a red/blue split along edges near the pointer light.
 * Flat field stays neutral because the split is gated by the light's own highlight.
 */
const AnalogShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uLight: { value: new THREE.Vector2(0.72, 0.55) },
    uResolution: { value: new THREE.Vector2(1, 1) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec2 uLight;
    uniform vec2 uResolution;
    varying vec2 vUv;

    float luma(vec3 color) {
      return dot(color, vec3(0.299, 0.587, 0.114));
    }

    float grain(vec2 uv, float seed) {
      return fract(sin(dot(uv + seed, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 texel = 1.0 / uResolution;
      float left = luma(texture2D(tDiffuse, vUv + vec2(-2.0 * texel.x, 0.0)).rgb);
      float right = luma(texture2D(tDiffuse, vUv + vec2(2.0 * texel.x, 0.0)).rgb);
      float down = luma(texture2D(tDiffuse, vUv + vec2(0.0, -2.0 * texel.y)).rgb);
      float up = luma(texture2D(tDiffuse, vUv + vec2(0.0, 2.0 * texel.y)).rgb);
      vec2 grad = vec2(right - left, up - down);
      float edge = smoothstep(0.012, 0.08, length(grad));
      /* Wide enough that a light at the top of the frame still fringes the figure. */
      float reach = smoothstep(1.4, 0.0, distance(vUv, uLight));
      float split = edge * reach;
      vec2 dir = length(grad) > 0.0001 ? normalize(grad) : vec2(0.0);
      vec2 off = dir * texel * mix(0.0, 8.0, split);
      vec4 baseTex = texture2D(tDiffuse, vUv);
      vec3 base = baseTex.rgb;
      float r = texture2D(tDiffuse, vUv + off).r;
      float b = texture2D(tDiffuse, vUv - off).b;
      vec3 color = mix(base, vec3(r, base.g, b), split * step(0.5, baseTex.a));
      float fine = grain(vUv * uResolution * 0.55, uTime);
      float clump = grain(floor(vUv * uResolution / 3.0), uTime * 0.37);
      float noise = fine * 0.65 + clump * 0.35;
      color += (noise - 0.5) * 0.015 * baseTex.a;
      gl_FragColor = vec4(color, baseTex.a);
    }
  `,
};

/** Architect mesh beside the preview headline. One GLB, pixel ratio capped, still. */
export function ReformerBackdrop({
  src = MESH_SRC,
  placement = "hero",
  showStar = true,
  palette,
  flush = false,
  figureScale = 1,
  growDown = false,
  analog = false,
  sway = false,
  transparentField = false,
}: {
  src?: string;
  placement?: "hero" | "center";
  showStar?: boolean;
  /** When set, field, figure, and key light stay inside that palette. */
  palette?: { field: string; figure: string; light: string; lightIntensity?: number };
  /** Drop the fade at the bottom of the field. */
  flush?: boolean;
  /** Multiplier on the fitted figure height. 1 matches the other trial rows. */
  figureScale?: number;
  /** Keep the fitted top and star where scale 1 put them. Extra height extends down. */
  growDown?: boolean;
  /** Film grain, and chromatic fringes where the pointer light meets an edge. */
  analog?: boolean;
  /** Slow yaw, 20 degrees each way around the figure's vertical center. */
  sway?: boolean;
  /** Leave the field clear so a layer behind the figure can show through. */
  transparentField?: boolean;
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
    const field = palette?.field ?? FIELD;
    const figure = palette?.figure ?? STONE;
    scene.background = transparentField ? null : new THREE.Color(field);
    scene.fog = new THREE.FogExp2(field, 0.08);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 40);
    camera.position.set(0.2, 0.2, 3.35);
    camera.lookAt(placement === "center" ? 0 : 0.9, 0.05, 0);

    scene.add(new THREE.AmbientLight(palette?.light ?? 0xffffff, palette ? 0.04 : 0.015));
    const pointer = new THREE.PointLight(
      palette?.light ?? 0xfff6ea,
      palette?.lightIntensity ?? 16,
      9,
      2,
    );
    // Top of the frame, where the pointer sits before it has moved onto the figure.
    pointer.position.set(0.5, 1.45, 1.7);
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
      color: figure,
      roughness: 0.84,
      metalness: 0.02,
    });
    const star = showStar ? new THREE.Mesh(starGeometry(), stone) : null;
    if (star) pivot.add(star);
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
      const height = Math.max(size.y, 0.001);
      const fitted = 1.476 / height;
      root.position.sub(center);
      root.scale.setScalar(fitted);
      pivot.position.set(placement === "center" ? 0 : 1.45, 0.02, 0);
      pivot.add(root);
      root.updateWorldMatrix(true, true);
      if (star) {
        const hand = highestOuterPoint(root);
        const starScale = 0.92 * (growDown ? 1 : figureScale);
        star.scale.setScalar(starScale);
        // The geometry is centered, so lift by one tip and the lower point rests on the hand.
        pivot.updateWorldMatrix(true, false);
        const local = pivot.worldToLocal(hand.clone());
        star.position.set(local.x, local.y + 0.2 * starScale, local.z);
      }
      if (growDown && figureScale !== 1) {
        const grown = fitted * figureScale;
        root.scale.setScalar(grown);
        // Top of the unscaled box stays put. (s * yTop - center.y) is the top after T * S.
        root.position.y -= (grown - fitted) * box.max.y;
        root.updateWorldMatrix(true, true);
      } else if (!growDown && figureScale !== 1) {
        root.scale.setScalar(fitted * figureScale);
        root.updateWorldMatrix(true, true);
        if (star) {
          const hand = highestOuterPoint(root);
          const starScale = 0.92 * figureScale;
          star.scale.setScalar(starScale);
          pivot.updateWorldMatrix(true, false);
          const local = pivot.worldToLocal(hand.clone());
          star.position.set(local.x, local.y + 0.2 * starScale, local.z);
        }
      }
    });

    const resize = () => {
      const width = el.clientWidth || 1;
      const height = el.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const composer = analog
      ? new EffectComposer(
          renderer,
          new THREE.WebGLRenderTarget(1, 1, { type: THREE.UnsignedByteType }),
        )
      : null;
    const analogPass = analog ? new ShaderPass(AnalogShader) : null;
    if (composer && analogPass) {
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new OutputPass());
      composer.addPass(analogPass);
    }
    const lightNdc = new THREE.Vector3();

    const fit = () => {
      resize();
      if (!composer) return;
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(el.clientWidth || 1, el.clientHeight || 1);
      analogPass?.uniforms.uResolution.value.set(
        (el.clientWidth || 1) * renderer.getPixelRatio(),
        (el.clientHeight || 1) * renderer.getPixelRatio(),
      );
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);

    const clock = new THREE.Clock();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const delta = clock.getDelta();
      if (star && !reducedMotion) star.rotation.z += delta * 0.045;
      if (sway && !reducedMotion) {
        // 36 seconds for a full pass: +20°, through center, −20°, and back.
        const cycle = clock.elapsedTime * ((Math.PI * 2) / 36);
        pivot.rotation.y = Math.sin(cycle) * ((20 * Math.PI) / 180);
      }
      pointer.position.lerp(pointerTarget, 1 - Math.exp(-delta * 8));
      if (composer && analogPass) {
        lightNdc.copy(pointer.position).project(camera);
        analogPass.uniforms.uLight.value.set(lightNdc.x * 0.5 + 0.5, lightNdc.y * 0.5 + 0.5);
        if (!reducedMotion) analogPass.uniforms.uTime.value += delta * 3.0;
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };
    tick();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      observer.disconnect();
      materials.forEach((material) => material.dispose());
      star?.geometry.dispose();
      composer?.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [src, placement, showStar, palette, figureScale, growDown, analog, sway, transparentField]);

  const horizonClass = [
    styles.horizon,
    flush ? styles.horizonFlush : "",
    transparentField ? styles.horizonOpen : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={horizonClass}
      style={palette && !transparentField ? { background: palette.field } : undefined}
      aria-hidden="true"
    >
      <div className={styles.roomHost} ref={host} />
    </div>
  );
}
