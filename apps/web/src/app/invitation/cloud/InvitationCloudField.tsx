"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

import styles from "../page.module.css";

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uPointer;
  uniform float uTime;
  uniform vec2 uRes;

  vec2 hash2(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(
      mix(dot(hash2(i), f), dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
      mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
      u.y
    ) * 0.5 + 0.5;
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.82, -0.57, 0.57, 0.82);
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = vec2(uv.x * aspect, uv.y);
    vec2 m = vec2(uPointer.x * aspect, uPointer.y);
    vec2 from = p - m;
    float dist = length(from);
    float pull = exp(-dist * 1.6);
    float spin = pull * (0.9 + uPointer.x * 0.8) * uTime * 0.35;
    float c = cos(spin);
    float s = sin(spin);
    vec2 spun = m + mat2(c, -s, s, c) * from;
    vec2 tangent = vec2(-from.y, from.x);
    spun += tangent * pull * (uPointer.y - 0.5) * 0.55;
    spun += from * pull * 0.12;

    vec2 drift = mat2(0.9, -0.44, 0.44, 0.9) * spun * 2.4 + vec2(uTime * 0.015, uTime * 0.008);
    float n = fbm(drift);
    float n2 = fbm(drift * 1.8 + vec2(4.2, 1.3));
    float bank = smoothstep(0.15, 0.95, uv.y * 0.35 + uv.x * 0.85);
    float density = smoothstep(0.42, 0.78, n * 0.65 + n2 * 0.35 + bank * 0.28);

    vec3 sky = mix(vec3(0.96, 0.94, 0.90), vec3(1.0, 0.98, 0.94), uv.y);
    vec3 warm = vec3(0.93, 0.86, 0.74);
    vec3 shadow = vec3(0.55, 0.54, 0.56);
    vec3 cloud = mix(shadow, vec3(0.98, 0.97, 0.95), n2);
    cloud = mix(cloud, warm, (1.0 - uv.x) * 0.25 * (1.0 - density));

    vec2 sun = vec2(0.92, 0.86);
    float rays = pow(max(dot(normalize(uv - sun + 1e-3), vec2(-0.55, -0.84)), 0.0), 18.0);
    rays *= 0.22 * (1.0 - density * 0.65);

    vec3 color = mix(sky, cloud, density);
    color += vec3(1.0, 0.94, 0.82) * rays;
    color += vec3(1.0, 0.96, 0.88) * pow(1.0 - dist * 0.35, 3.0) * 0.04;
    gl_FragColor = vec4(color, 1.0);
  }
`;

/** Pointer-reactive cloud plate for the invitation experiment. */
export function InvitationCloudField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const plate = canvas;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const scene = new THREE.Scene();
    const pointer = { x: 0.78, y: 0.7 };
    const target = { x: 0.78, y: 0.7 };
    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(pointer.x, pointer.y) },
      uRes: { value: new THREE.Vector2(1, 1) },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

    function resize() {
      const width = plate.clientWidth || 1;
      const height = plate.clientHeight || 1;
      renderer.setSize(width, height, false);
      uniforms.uRes.value.set(width, height);
    }
    resize();

    function onMove(event: PointerEvent) {
      const rect = plate.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      target.x = THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width, 0, 1);
      target.y = THREE.MathUtils.clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1);
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("resize", resize);

    let frame = 0;
    const start = performance.now();
    function tick(now: number) {
      pointer.x += (target.x - pointer.x) * 0.06;
      pointer.y += (target.y - pointer.y) * 0.06;
      uniforms.uPointer.value.set(pointer.x, pointer.y);
      uniforms.uTime.value = reduced ? 0 : (now - start) / 1000;
      renderer.render(scene, camera);
      if (!reduced) frame = window.requestAnimationFrame(tick);
    }
    frame = window.requestAnimationFrame(tick);
    if (reduced) tick(start);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className={styles.heroVideo} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.heroVideoMedia} />
    </div>
  );
}
