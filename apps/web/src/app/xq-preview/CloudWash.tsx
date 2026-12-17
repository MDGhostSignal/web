"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

import styles from "./page.module.css";
import { renderBudget } from "./renderBudget";

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/** Grayscale acrylic washes. Field gray, with mist-colored blooms drifting across it. */
const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uRes;
  uniform int uOctaves;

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
    float a = 0.55;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      if (i >= uOctaves) break;
      v += a * noise(p);
      p = rot * p * 2.05 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = vec2(vUv.x * aspect, vUv.y);
    float t = uTime;

    vec2 slide = vec2(t * 0.045, t * 0.012);
    vec2 q = vec2(
      fbm(p * 0.85 + slide),
      fbm(p * 0.85 - slide.yx + vec2(2.2, 8.1))
    );
    vec2 warp = p + q * 0.85 + vec2(t * 0.03, sin(t * 0.07) * 0.08);
    float body = fbm(warp);
    float pigment = fbm(warp * 2.3 - slide * 1.4);
    float bloom = smoothstep(0.34, 0.78, body);
    float rim = smoothstep(0.46, 0.52, body) * (1.0 - smoothstep(0.58, 0.7, body));
    float pool = smoothstep(0.55, 0.9, pigment);

    vec3 field = vec3(0.145, 0.149, 0.173);
    vec3 mist = vec3(0.32, 0.33, 0.34);
    vec3 shade = vec3(0.10, 0.10, 0.11);
    float amount = bloom * 0.22 + rim * 0.10 + pool * 0.06;
    vec3 color = mix(field, mist, amount);
    color = mix(color, shade, pool * rim * 0.18);
    gl_FragColor = vec4(color, 1.0);
  }
`;

/** Full-page cloud wash behind the preview. Grayscale only. */
export function CloudWash() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const budget = renderBudget();
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
    renderer.setPixelRatio(budget.pixelRatio);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const scene = new THREE.Scene();
    const uniforms = {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uOctaves: { value: budget.low ? 2 : 4 },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    const resize = () => {
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;
      renderer.setSize(width, height, false);
      uniforms.uRes.value.set(width, height);
    };
    resize();
    window.addEventListener("resize", resize);

    const clock = new THREE.Clock();
    let frame = 0;
    const loop = () => {
      if (document.hidden) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(loop);
      if (!reduced) uniforms.uTime.value += Math.min(clock.getDelta(), 0.05);
      renderer.render(scene, camera);
    };
    const poke = () => {
      if (!frame && !document.hidden) loop();
    };
    document.addEventListener("visibilitychange", poke);
    poke();

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", poke);
      window.removeEventListener("resize", resize);
      mesh.geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.cloudWash} aria-hidden="true" />;
}
