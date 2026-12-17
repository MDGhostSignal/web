"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import relief from "./relief.module.css";

const TILES = [
  { src: "/images/relief/mural-left.glb", order: 0 },
  { src: "/images/relief/mural-center.glb", order: 1 },
  { src: "/images/relief/mural-right.glb", order: 2 },
];
const WHITE = [0xe4 / 255, 0xe0 / 255, 0xda / 255];

const VERT = /* glsl */ `
  uniform sampler2D tFlow;
  varying float vExtrude;
  varying vec3 vNormalW;
  void main() {
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec2 uvScreen = (clip.xy / clip.w + 1.0) * 0.5;
    vec4 flow = texture2D(tFlow, uvScreen);
    float extrude = clamp(mix(flow.b, flow.a, 0.5), 0.0, 1.0);
    vExtrude = extrude;
    vec3 shaped = position;
    shaped.z *= mix(0.05, 1.0, extrude);
    vec3 n = normalize(mix(vec3(0.0, 0.0, 1.0), normal, extrude));
    vNormalW = normalize(mat3(modelMatrix) * n);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(shaped, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uWhite;
  varying float vExtrude;
  varying vec3 vNormalW;
  void main() {
    vec3 n = normalize(vNormalW);
    float key = clamp(dot(n, normalize(vec3(-0.32, 0.46, 0.82))), 0.0, 1.0);
    float shade = mix(0.55, 1.0, key);
    vec3 color = mix(uWhite, uWhite * shade, vExtrude);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const FLOW_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FLOW_FRAG = /* glsl */ `
  uniform sampler2D tMap;
  uniform float uFalloff;
  uniform float uAlpha;
  uniform float uDissipation;
  uniform float uDeltaMult;
  uniform float uAspect;
  uniform vec2 uMouse;
  uniform vec2 uVelocity;
  uniform float uTime;
  varying vec2 vUv;
  vec4 getStamp(vec2 velocity, vec2 mouse) {
    vec2 cursor = vUv - mouse;
    cursor.x *= uAspect;
    velocity *= 50.0;
    float magnitude = 1.0 - pow(1.0 - min(1.0, length(velocity)), 2.0);
    vec4 stamp = vec4(velocity, magnitude, 1.0);
    float dist = length(cursor);
    float falloff = smoothstep(uFalloff, uFalloff * 0.15, dist);
    falloff = falloff * falloff * (3.0 - 2.0 * falloff);
    falloff *= uAlpha;
    return stamp * falloff;
  }
  void main() {
    vec4 data = texture2D(tMap, vUv);
    float friction = (1.0 / uDissipation) - 1.0;
    data *= 1.0 / (1.0 + uDeltaMult * friction);
    data += getStamp(uVelocity, uMouse) * uDeltaMult;
    data = min(data, vec4(1.0));
    data.rgb = max(data.rgb, vec3(-1.0));
    gl_FragColor = data;
  }
`;

/**
 * Sculpted relief. Its own Z flattens to 5% until the flow map lifts it,
 * and the stone is lit from the mesh normals.
 */
export function ReliefSlab() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0xe4e0da, 1);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    camera.position.set(0, 0, 4.2);

    const flowTargets = [0, 1].map(
      () =>
        new THREE.WebGLRenderTarget(512, 512, {
          type: THREE.HalfFloatType,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          depthBuffer: false,
          stencilBuffer: false,
        }),
    );
    let flowRead = 0;
    const flowScene = new THREE.Scene();
    const flowCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const flowUniforms = {
      tMap: { value: flowTargets[0].texture },
      uFalloff: { value: 0.323 },
      uAlpha: { value: 1 },
      uDissipation: { value: 0.953 },
      uDeltaMult: { value: 1 },
      uAspect: { value: 16 / 9 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uVelocity: { value: new THREE.Vector2() },
      uTime: { value: 0 },
    };
    const flowMat = new THREE.ShaderMaterial({
      uniforms: flowUniforms,
      vertexShader: FLOW_VERT,
      fragmentShader: FLOW_FRAG,
      depthTest: false,
      depthWrite: false,
    });
    const flowQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), flowMat);
    flowScene.add(flowQuad);

    const uniforms = {
      tFlow: { value: flowTargets[0].texture },
      uWhite: { value: new THREE.Vector3(...WHITE) },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERT,
      fragmentShader: FRAG,
    });
    const root = new THREE.Group();
    scene.add(root);

    const loader = new GLTFLoader();
    const placed: THREE.Object3D[] = [];
    let loaded = 0;
    for (const tile of TILES) {
      loader.load(tile.src, (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);
        const height = 1.7;
        model.scale.setScalar(height / Math.max(size.y, 0.001));
        model.userData.order = tile.order;
        model.userData.width = size.x * model.scale.x;
        model.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) mesh.material = mat;
        });
        placed.push(model);
        loaded += 1;
        if (loaded === TILES.length) {
          placed.sort((a, b) => a.userData.order - b.userData.order);
          const total = placed.reduce((sum, item) => sum + item.userData.width, 0);
          let cursor = -total / 2;
          for (const item of placed) {
            item.position.x = cursor + item.userData.width / 2;
            cursor += item.userData.width;
            root.add(item);
          }
          const fit = 3.05 / total;
          root.scale.setScalar(fit);
        }
      });
    }



    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const easedMouse = new THREE.Vector2(0.5, 0.5);
    let pointerInside = false;
    let lastX = 0;
    let lastY = 0;
    let hasLast = false;

    const fitView = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      flowUniforms.uAspect.value = w / h;
    };
    fitView();
    const resize = new ResizeObserver(fitView);
    resize.observe(el);

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      pointerInside = inside && !reduced;
      if (!inside) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;
      if (hasLast) flowUniforms.uVelocity.value.set(x - lastX, y - lastY);
      lastX = x;
      lastY = y;
      hasLast = true;
      targetMouse.set(x, y);
    };
    window.addEventListener("pointermove", onMove);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      easedMouse.lerp(targetMouse, 0.4);
      flowUniforms.uMouse.value.copy(easedMouse);
      if (!pointerInside) flowUniforms.uVelocity.value.set(0, 0);
      flowUniforms.uDeltaMult.value = Math.min(dt * 1000, 32) / 16;
      flowUniforms.uTime.value += dt;
      flowUniforms.tMap.value = flowTargets[flowRead].texture;
      const write = 1 - flowRead;
      renderer.setRenderTarget(flowTargets[write]);
      renderer.render(flowScene, flowCamera);
      renderer.setRenderTarget(null);
      flowRead = write;
      uniforms.tFlow.value = flowTargets[flowRead].texture;
      flowUniforms.uVelocity.value.multiplyScalar(0.4);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener("pointermove", onMove);
      mat.dispose();
      flowMat.dispose();
      flowQuad.geometry.dispose();
      flowTargets.forEach((rt) => rt.dispose());

      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) mesh.geometry.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className={relief.plate} aria-hidden="true">
      <div className={relief.host} ref={host} />
    </div>
  );
}
