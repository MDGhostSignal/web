"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

import styles from "./page.module.css";
import { renderBudget } from "./renderBudget";

const MESH_SRC = "/images/xq-preview/statues/meshes/architect-meshy.glb";
const STAR_SRC = "/images/xq-preview/statues/meshes/architect-star-meshy.glb?v=2";
/**
 * First render aimed the file's +Z at the camera and showed the bun and the
 * back of the cloak. The plate front is the opposite face.
 */
const ASSET_FRONT = new THREE.Vector3(0, 0, -1);
/** --gs-tw-stone-900, the same black as the field. */
const STONE = 0x1c1917;
const FIELD = 0x1c1917;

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
 * Grain over the whole frame, and a gold split along edges near the pointer light.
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
      float edge = smoothstep(0.0, 0.16, length(grad));
      /* Wide enough that a light at the top of the frame still fringes the figure. */
      float reach = smoothstep(1.4, 0.0, distance(vUv, uLight));
      float split = edge * reach;
      vec2 dir = length(grad) > 0.0001 ? normalize(grad) : vec2(0.0);
      vec2 off = dir * texel * mix(0.0, 8.0, split);
      vec4 baseTex = texture2D(tDiffuse, vUv);
      vec3 base = baseTex.rgb;
      float plusL = luma(texture2D(tDiffuse, vUv + off).rgb);
      float minusL = luma(texture2D(tDiffuse, vUv - off).rgb);
      float lean = clamp(plusL - minusL, -1.0, 1.0);
      vec3 gold = vec3(0.86, 0.70, 0.38);
      vec3 deepGold = vec3(0.42, 0.28, 0.08);
      vec3 fringe = mix(deepGold, gold, lean * 0.5 + 0.5);
      float mask = split * smoothstep(0.2, 0.85, baseTex.a) * 0.275;
      vec3 color = mix(base, fringe, mask);
      float fine = grain(vUv * uResolution * 0.55, uTime);
      float clump = grain(floor(vUv * uResolution / 3.0), uTime * 0.37);
      float noise = fine * 0.65 + clump * 0.35;
      /* Full-frame dither. Breaks the 8-bit steps in the light falloff. */
      color += (noise - 0.5) * 0.022;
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
  spinStar = true,
  transparentField = false,
  pointerReveal = false,
  court,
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
  /** Film grain, and gold fringes where the pointer light meets an edge. */
  analog?: boolean;
  /** Slow yaw, 20 degrees each way around the figure's vertical center. */
  sway?: boolean;
  /** Turn the star. The preview hero leaves this off. */
  spinStar?: boolean;
  /** Leave the field clear so a layer behind the figure can show through. */
  transparentField?: boolean;
  /** No standing light on the figure. The pointer is what makes it visible. */
  pointerReveal?: boolean;
  /** Dark painted field for the hero wall. The map never receives it. */
  court?: string;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const budget = renderBudget();
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setPixelRatio(budget.pixelRatio);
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
    scene.fog = new THREE.FogExp2(field, 0.045);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 40);
    camera.position.set(0.2, 0.2, 3.35);
    camera.lookAt(placement === "center" ? 0 : 0.9, 0.05, 0);
    // Layer 1 is the wall only, so the resting pool never holds the figure out of the dark.
    camera.layers.enable(1);

    scene.add(
      new THREE.AmbientLight(
        palette?.light ?? 0xffffff,
        pointerReveal ? 0 : palette ? 0.012 : 0.015,
      ),
    );
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: field,
      roughness: 1,
      metalness: 0,
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(28, 16), wallMaterial);
    wall.position.set(placement === "center" ? 0 : 0.7, 0.15, -1.7);
    wall.layers.enable(1);
    scene.add(wall);
    let courtTexture: THREE.Texture | null = null;
    if (court) {
      const textures = new THREE.TextureLoader();
      textures.load(court, (tex) => {
        if (!alive) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        wallMaterial.map = tex;
        wallMaterial.color.set(0xc4c4c4);
        wallMaterial.needsUpdate = true;
        courtTexture = tex;
        fitCourt();
      });
    }
    const COURT_ASPECT = 4 / 3;
    const fitCourt = () => {
      if (!courtTexture) return;
      const frame = Math.max(camera.aspect, 0.01);
      courtTexture.wrapS = THREE.ClampToEdgeWrapping;
      courtTexture.wrapT = THREE.ClampToEdgeWrapping;
      if (frame > COURT_ASPECT) {
        const y = COURT_ASPECT / frame;
        courtTexture.repeat.set(1, y);
        courtTexture.offset.set(0, (1 - y) * 0.5);
      } else {
        const x = frame / COURT_ASPECT;
        courtTexture.repeat.set(x, 1);
        courtTexture.offset.set((1 - x) * 0.5, 0);
      }
      if (window.matchMedia("(max-width: 760px)").matches) {
        // Positive V keeps the cloud hole in frame and drops it below the top edge.
        courtTexture.offset.y += 0.16;
      }
    };
    const fitWall = () => {
      // Square to the lens, a little past the frame, so the painting has no corner gap.
      const dist = 5;
      const look = new THREE.Vector3();
      camera.getWorldDirection(look);
      wall.position.copy(camera.position).addScaledVector(look, dist);
      wall.quaternion.copy(camera.quaternion);
      const height = 2 * Math.tan((camera.fov * Math.PI) / 360) * dist * 1.12;
      const width = height * camera.aspect;
      wall.scale.set(width / 28, height / 16, 1);
      fitCourt();
    };
    const pool = new THREE.PointLight(palette?.light ?? 0xbdbdbd, 7, 0, 2);
    pool.position.set(placement === "center" ? -0.15 : 0.35, 1.15, 0.15);
    pool.layers.set(1);
    scene.add(pool);
    if (!pointerReveal) {
      const rest = new THREE.PointLight(
        palette?.light ?? 0xfff6ea,
        palette?.lightIntensity ?? 16,
        0,
        2,
      );
      rest.position.set(0.5, 1.45, 1.7);
      scene.add(rest);
    }
    // Decay 4.5 is 20% inside the previous pool, and 40% inside decay 2.
    // The intensity lift keeps the center as bright as decay 2 at the figure.
    const pointer = new THREE.PointLight(
      0xd6c7a2,
      (palette?.lightIntensity ?? 16) * (pointerReveal ? 1 : 0.5) * 3.79,
      0,
      4.5,
    );
    const pointerPark = new THREE.Vector3(0.5, 8, 1.7);
    pointer.position.copy(pointerPark);
    scene.add(pointer);
    const pointerTarget = pointerPark.clone();

    const onPointer = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointerTarget.set(x * 2.6 + 0.5, y * 1.45, 1.7);
    };
    const parkPointer = () => pointerTarget.copy(pointerPark);
    window.addEventListener("pointermove", onPointer);
    window.addEventListener("pointerleave", parkPointer);

    const pivot = new THREE.Group();
    scene.add(pivot);
    const stone = new THREE.MeshStandardMaterial({
      color: figure,
      roughness: 0.84,
      metalness: 0.02,
      transparent: true,
      opacity: 0,
    });
    let bodyReady = false;
    let revealAt = 0;
    const beginFade = () => {
      if (revealAt) return;
      revealAt = performance.now();
    };
    const star = new THREE.Group();
    let starReady = false;
    if (showStar) pivot.add(star);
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
      pivot.position.set(0, 0.02, 0);
      placeFigure();
      pivot.add(root);
      root.updateWorldMatrix(true, true);
      if (showStar && starReady) placeStar(root);
      if (growDown && figureScale !== 1) {
        const grown = fitted * figureScale;
        root.scale.setScalar(grown);
        // Top of the unscaled box stays put. (s * yTop - center.y) is the top after T * S.
        root.position.y -= (grown - fitted) * box.max.y;
        root.updateWorldMatrix(true, true);
      } else if (!growDown && figureScale !== 1) {
        root.scale.setScalar(fitted * figureScale);
        root.updateWorldMatrix(true, true);
        if (showStar && starReady) placeStar(root);
      }
      bodyReady = true;
      if (!showStar || starReady) beginFade();
    });
    const placeStar = (root: THREE.Object3D) => {
      const hand = highestOuterPoint(root);
      const span = 0.23 * (growDown ? 1 : figureScale);
      star.scale.setScalar(span);
      pivot.updateWorldMatrix(true, false);
      const local = pivot.worldToLocal(hand.clone());
      star.position.set(local.x, local.y + span * 0.72, local.z + span * 0.12);
    };
    if (showStar) {
      loader.load(STAR_SRC, (gltf) => {
        if (!alive) return;
        const model = gltf.scene;
        model.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.geometry.computeVertexNormals();
          mesh.material = stone;
        });
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const thin = Math.min(size.x, size.y, size.z);
        if (thin === size.y) model.rotateX(Math.PI / 2);
        else if (thin === size.x) model.rotateY(Math.PI / 2);
        const fitted = new THREE.Box3().setFromObject(model);
        const fittedSize = fitted.getSize(new THREE.Vector3());
        const center = fitted.getCenter(new THREE.Vector3());
        const longest = Math.max(fittedSize.x, fittedSize.y, fittedSize.z, 0.001);
        model.position.sub(center);
        model.scale.setScalar(1 / longest);
        star.add(model);
        starReady = true;
        const figure = pivot.children.find((child) => child !== star);
        if (figure) placeStar(figure);
        if (bodyReady) beginFade();
      });
    }

    const placeFigure = () => {
      const compact =
        placement !== "center" && window.matchMedia("(max-width: 760px)").matches;
      pivot.position.x = placement === "center" ? 0 : compact ? 0.15 : 1.45;
      pivot.position.y =
        placement === "center" && figureScale > 1 ? -0.72 : compact ? -0.42 : 0.02;
      camera.position.z = compact ? 2.55 : 3.35;
      camera.lookAt(placement === "center" ? 0 : compact ? 0.1 : 0.9, compact ? 0.12 : 0.05, 0);
    };
    const resize = () => {
      const width = el.clientWidth || 1;
      const height = el.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      placeFigure();
      camera.updateProjectionMatrix();
    };
    const composer =
      analog && !budget.low
        ? new EffectComposer(
            renderer,
            new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }),
          )
        : null;
    const analogPass = composer ? new ShaderPass(AnalogShader) : null;
    if (composer && analogPass) {
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new OutputPass());
      composer.addPass(analogPass);
    }
    const lightNdc = new THREE.Vector3();

    const fit = () => {
      resize();
      fitWall();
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
    let onScreen = true;
    const loop = () => {
      if (document.hidden || !onScreen) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(loop);
      const delta = Math.min(clock.getDelta(), 0.05);
      if (revealAt) {
        const t = Math.min(1, (performance.now() - revealAt) / 2600);
        const eased = t * t * (3 - 2 * t);
        stone.opacity = reducedMotion ? 1 : eased;
      }
      if (star && spinStar && !reducedMotion) star.rotation.z += delta * 0.045;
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
    const poke = () => {
      if (!frame && !document.hidden && onScreen) loop();
    };
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      poke();
    });
    seen.observe(el);
    document.addEventListener("visibilitychange", poke);
    poke();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", poke);
      seen.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerleave", parkPointer);
      observer.disconnect();
      materials.forEach((material) => material.dispose());
      wall.geometry.dispose();
      wallMaterial.dispose();
      courtTexture?.dispose();
      star.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) mesh.geometry.dispose();
      });
      composer?.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [src, placement, showStar, palette, figureScale, growDown, analog, sway, spinStar, transparentField, pointerReveal, court]);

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
