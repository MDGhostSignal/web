"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";

import { useIsomorphicLayoutEffect } from "@/motion/useIsomorphicLayoutEffect";

import { ARCHETYPES, type ArchetypeCode } from "@/lib/xq/constants";

import styles from "./page.module.css";

/** Locked shorts from docs/XQ_ARCHETYPE_COPY.md. */
const SHORT: Record<ArchetypeCode, string> = {
  "C-P-C":
    "You belong with people who protect what is good and take their time making it.",
  "C-P-L":
    "You belong with people who want more people included, without weakening what they already have.",
  "C-S-C":
    "You belong with people who care that the work is done right, and that it stays that way.",
  "C-S-L":
    "You belong with people who want to build something that lasts longer than one project.",
  "X-P-C":
    "You belong with people who change things by making them better and more personal.",
  "X-P-L": "You belong with people who can get others to care, and to move with them.",
  "X-S-C": "You belong with people who fix a broken way of working by redesigning it.",
  "X-S-L": "You belong with the people building a world that has room for you in it.",
};

/** Who the figure stands in for. First line of each locked paragraph. */
export const EMBODIES: Record<ArchetypeCode, string> = {
  "C-P-C": "The Steward keeps the fire and values the time the process takes.",
  "C-P-L": "The Shepherd carries what is good to more people.",
  "C-S-C": "The Conservator keeps excellence from depending on one careful person in the room.",
  "C-S-L": "The Institution Builder thinks past the current project.",
  "X-P-C": "The Artisan Reformer changes the work by making it.",
  "X-P-L": "The Catalyst wants change that reaches people.",
  "X-S-C": "The Designer reimagines the work through form, care, and intention.",
  "X-S-L": "The Architect builds at the scale of a field: a market, a culture, a network.",
};

export const PLATE: Record<ArchetypeCode, string> = {
  "C-P-C": "/images/xq-preview/archetypes/steward.webp",
  "C-P-L": "/images/xq-preview/archetypes/shepherd.webp",
  "C-S-C": "/images/xq-preview/archetypes/conservator.webp",
  "C-S-L": "/images/xq-preview/archetypes/institution-builder.webp",
  "X-P-C": "/images/xq-preview/archetypes/artisan-reformer.webp",
  "X-P-L": "/images/xq-preview/archetypes/catalyst.webp",
  "X-S-C": "/images/xq-preview/archetypes/designer.webp",
  "X-S-L": "/images/xq-preview/archetypes/architect.webp",
};

/** Continuity, then Change. Four across, two down. */
export const GALLERY: ArchetypeCode[] = [
  "C-P-C",
  "C-P-L",
  "C-S-C",
  "C-S-L",
  "X-P-C",
  "X-P-L",
  "X-S-C",
  "X-S-L",
];

export const VIEW_W = 1000;
export const VIEW_H = 640;

/** Craft sits nearer the centre. Leverage sits toward the corners. */
export const ANCHORS: Record<ArchetypeCode, { x: number; y: number }> = {
  "C-P-L": { x: 168, y: 168 },
  "C-P-C": { x: 360, y: 248 },
  "X-P-C": { x: 640, y: 248 },
  "X-P-L": { x: 832, y: 168 },
  "C-S-L": { x: 168, y: 472 },
  "C-S-C": { x: 360, y: 392 },
  "X-S-C": { x: 640, y: 392 },
  "X-S-L": { x: 832, y: 472 },
};

const RING = 42;

const GRID: Array<[number, number, number, number]> = [
  [168, 168, 832, 168],
  [360, 248, 640, 248],
  [360, 392, 640, 392],
  [168, 472, 832, 472],
  [168, 168, 168, 472],
  [360, 248, 360, 392],
  [640, 248, 640, 392],
  [832, 168, 832, 472],
];

function insetSegment(x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const ux = (dx / length) * RING;
  const uy = (dy / length) * RING;
  return { x1: x1 + ux, y1: y1 + uy, x2: x2 - ux, y2: y2 - uy };
}

type Tip = {
  code: ArchetypeCode;
  x: number;
  y: number;
  flipX: boolean;
  flipY: boolean;
};

function place(x: number, y: number) {
  return {
    flipX: x > window.innerWidth - 380,
    flipY: y > window.innerHeight - 240,
  };
}

/** Tablets and touch screens open the card on tap. Hover stays on a wide mouse. */
function tapMode() {
  return window.matchMedia("(max-width: 1100px), (pointer: coarse)").matches;
}

export function TipBody({ code }: { code: ArchetypeCode }) {
  const archetype = ARCHETYPES[code];
  return (
    <>
      <p className={styles.mapTipName}>{archetype.name}</p>
      <p className={styles.mapTipRole}>{archetype.tagline}</p>
      <p className={styles.mapTipText}>{EMBODIES[code]}</p>
      <p className={styles.mapTipText}>{SHORT[code]}</p>
    </>
  );
}

export function TipCard({ tip }: { tip: Tip }) {
  return createPortal(
    <div
      className={styles.mapTip}
      role="tooltip"
      style={{
        left: tip.x,
        top: tip.y,
        transform: `translate(${tip.flipX ? "calc(-100% - 16px)" : "16px"}, ${tip.flipY ? "calc(-100% - 16px)" : "16px"})`,
      }}
    >
      <TipBody code={tip.code} />
    </div>,
    document.body,
  );
}

export function useTip() {
  const [hover, setHover] = useState<Tip | null>(null);
  const pinned = useRef(false);
  const armed = useRef(false);

  function show(code: ArchetypeCode, x: number, y: number) {
    if (tapMode()) return;
    pinned.current = false;
    setHover({ code, x, y, ...place(x, y) });
  }

  function hide(code: ArchetypeCode) {
    if (tapMode() || pinned.current) return;
    setHover((prev) => (prev?.code === code ? null : prev));
  }

  function pin(code: ArchetypeCode, x: number, y: number) {
    pinned.current = true;
    setHover({ code, x, y, ...place(x, y) });
  }

  /** Record whether this press started on a figure that was already open. */
  function arm(code: ArchetypeCode) {
    armed.current = pinned.current && hover?.code === code;
  }

  /**
   * A tap opens the card. A second tap on the same figure closes it.
   * The click that follows focus must not close the figure the press just opened.
   */
  function choose(code: ArchetypeCode, x: number, y: number, keyboard: boolean) {
    if (!tapMode()) return;
    if (keyboard || !armed.current) {
      pin(code, x, y);
      armed.current = false;
      return;
    }
    pinned.current = false;
    armed.current = false;
    setHover(null);
  }

  return { hover, show, hide, pin, arm, choose };
}

export function ArchetypeGallery() {
  const { hover, show, hide } = useTip();

  return (
    <>
      <ul className={styles.plateGrid}>
        {GALLERY.map((code) => {
          const archetype = ARCHETYPES[code];
          const active = hover?.code === code;
          return (
            <li key={code}>
              <button
                type="button"
                className={active ? `${styles.plateHit} ${styles.plateHitUp}` : styles.plateHit}
                aria-label={`${archetype.name}. ${archetype.tagline} ${EMBODIES[code]}`}
                onPointerEnter={(event) => show(code, event.clientX, event.clientY)}
                onPointerMove={(event) => show(code, event.clientX, event.clientY)}
                onPointerLeave={() => hide(code)}
                onFocus={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  show(code, rect.right, rect.top);
                }}
                onBlur={() => hide(code)}
              >
                <img src={PLATE[code]} alt="" />
              </button>
            </li>
          );
        })}
      </ul>
      {hover ? <TipCard tip={hover} /> : null}
    </>
  );
}

type MapCloud = {
  code: ArchetypeCode;
  positions: Float32Array;
  colors: Float32Array;
  count: number;
  reachX: number;
  reachY: number;
};

type DustFigureProps = {
  cloud: MapCloud;
  spinStar?: boolean;
  shape?: "cube" | "sphere";
  animate?: boolean;
  packed?: boolean;
};

function shadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const paint = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  paint.addColorStop(0, "rgba(28, 28, 28, 0.42)");
  paint.addColorStop(1, "rgba(28, 28, 28, 0)");
  ctx.fillStyle = paint;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function MapPlacement({
  cloud,
  x,
  y,
  scale,
  active,
  shadowMap,
  Figure,
}: {
  cloud: MapCloud;
  x: number;
  y: number;
  scale: number;
  active: boolean;
  shadowMap: THREE.Texture | null;
  Figure: ComponentType<DustFigureProps>;
}) {
  const group = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const lift = useRef(0);

  useFrame((_, delta) => {
    const target = active ? 0.16 : 0;
    lift.current += (target - lift.current) * Math.min(1, delta * 7);
    if (group.current) group.current.position.y = y + lift.current;
    const disc = shadow.current;
    if (!disc) return;
    disc.position.set(x, y - scale * cloud.reachY * 0.92, -0.4);
    const material = disc.material as THREE.MeshBasicMaterial;
    material.opacity = (lift.current / 0.16) * 0.85;
    const spread = 1 + lift.current * 3;
    disc.scale.set(spread, spread, 1);
  });

  return (
    <>
      {shadowMap ? (
        <mesh ref={shadow} position={[x, y - scale * cloud.reachY * 0.92, -0.4]} renderOrder={-1}>
          <planeGeometry args={[scale * cloud.reachX * 1.6, scale * cloud.reachX * 0.55]} />
          <meshBasicMaterial map={shadowMap} transparent depthWrite={false} opacity={0} />
        </mesh>
      ) : null}
      <group ref={group} position={[x, y, 0]} scale={scale}>
        <Figure cloud={cloud} spinStar={cloud.code === "X-S-L"} shape="cube" animate={false} packed />
      </group>
    </>
  );
}

function MapScene({
  clouds,
  active,
  Figure,
}: {
  clouds: MapCloud[];
  active: ArchetypeCode | null;
  Figure: ComponentType<DustFigureProps>;
}) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const worldW = 10;
  const worldH = worldW * (VIEW_H / VIEW_W);
  const ortho = camera as THREE.OrthographicCamera;
  const aspect = size.width / Math.max(size.height, 1);
  const viewAspect = worldW / worldH;
  const spanW = aspect > viewAspect ? worldH * aspect : worldW;
  const spanH = aspect > viewAspect ? worldH : worldW / aspect;
  ortho.left = -spanW / 2;
  ortho.right = spanW / 2;
  ortho.top = spanH / 2;
  ortho.bottom = -spanH / 2;
  ortho.updateProjectionMatrix();
  const shadowMap = useRef<THREE.Texture | null>(null);
  if (!shadowMap.current && typeof document !== "undefined") shadowMap.current = shadowTexture();

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[40, 60, 80]} intensity={1.6} />
      <directionalLight position={[-50, 10, -30]} intensity={0.45} />
      {clouds.map((cloud) => {
        const anchor = ANCHORS[cloud.code];
        const x = (anchor.x / VIEW_W) * worldW - worldW / 2;
        const y = worldH / 2 - (anchor.y / VIEW_H) * worldH;
        const scale = (worldW * 0.085) / (cloud.reachX * 2);
        return (
          <MapPlacement
            key={cloud.code}
            cloud={cloud}
            x={x}
            y={y}
            scale={scale}
            active={active === cloud.code}
            shadowMap={shadowMap.current}
            Figure={Figure}
          />
        );
      })}
    </>
  );
}

function MapVoxelLayer({ active }: { active: ArchetypeCode | null }) {
  const [clouds, setClouds] = useState<MapCloud[] | null>(null);
  const [Figure, setFigure] = useState<ComponentType<DustFigureProps> | null>(null);

  useIsomorphicLayoutEffect(() => {
    let running = true;
    Promise.all([import("./ArchetypeVoxels"), import("./ArchitectVoxels")]).then(
      ([{ buildCloud, VOXEL_SRC, MAP_COLS }, voxels]) => {
        if (!running) return;
        setFigure(() => voxels.DustFigure);
        Promise.all(
          GALLERY.map(
            (code) =>
              new Promise<HTMLImageElement>((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => reject(new Error(code));
                img.src = VOXEL_SRC[code];
              }),
          ),
        )
          .then((images) => {
            if (!running) return;
            const next = images.flatMap((image, index) => {
              const cloud = buildCloud(image, MAP_COLS, 2, 1);
              return cloud ? [{ ...cloud, code: GALLERY[index] }] : [];
            });
            if (next.length === GALLERY.length) setClouds(next);
          })
          .catch(() => {});
      },
    );
    return () => {
      running = false;
    };
  }, []);

  if (!clouds || !Figure) return null;
  return (
    <div className={styles.mapVoxels}>
      <Canvas
        gl={{ alpha: true, antialias: true }}
        orthographic
        camera={{ position: [0, 0, 30], zoom: 1, near: -40, far: 40 }}
        dpr={1}
      >
        <MapScene clouds={clouds} active={active} Figure={Figure} />
      </Canvas>
    </div>
  );
}

export function PreviewMap() {
  const { hover, show, hide, pin, arm, choose } = useTip();

  return (
    <div className={styles.mapWrap}>
      <svg
        className={styles.mapSvg}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label="Eight archetype figures on a Continuity and Change map"
      >
        <g
          className={styles.mapGrid}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray="0.8 5.5"
        >
          {GRID.map(([x1, y1, x2, y2]) => {
            const line = insetSegment(x1, y1, x2, y2);
            return (
              <line
                key={`${x1}-${y1}-${x2}-${y2}`}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
              />
            );
          })}
        </g>
        <g className={styles.mapAxis} fill="none" stroke="currentColor" strokeWidth="1.1">
          <line x1="120" y1="320" x2="880" y2="320" />
          <line x1="500" y1="90" x2="500" y2="550" />
        </g>
        <g className={styles.mapLabel}>
          <text x="28" y="316">
            Continuity
          </text>
          <text x="972" y="316" textAnchor="end">
            Change
          </text>
          <text x="500" y="48" textAnchor="middle">
            Person
          </text>
          <text x="500" y="608" textAnchor="middle">
            System
          </text>
        </g>
      </svg>
      <MapVoxelLayer active={hover?.code ?? null} />
      {(Object.keys(ANCHORS) as ArchetypeCode[]).map((code) => {
        const anchor = ANCHORS[code];
        const archetype = ARCHETYPES[code];
        const active = hover?.code === code;
        return (
          <button
            key={code}
            type="button"
            className={active ? `${styles.mapFigure} ${styles.mapFigureUp}` : styles.mapFigure}
            style={{
              left: `${(anchor.x / VIEW_W) * 100}%`,
              top: `${(anchor.y / VIEW_H) * 100}%`,
            }}
            aria-label={`${archetype.name}. ${archetype.tagline} ${EMBODIES[code]}`}
            aria-pressed={active}
            onPointerEnter={(event) => show(code, event.clientX, event.clientY)}
            onPointerMove={(event) => show(code, event.clientX, event.clientY)}
            onPointerLeave={() => hide(code)}
            onPointerDown={() => arm(code)}
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              choose(code, rect.left + rect.width / 2, rect.top, event.detail === 0);
            }}
            onFocus={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              if (tapMode()) {
                pin(code, rect.left + rect.width / 2, rect.top);
                return;
              }
              show(code, rect.right, rect.top);
            }}
            onBlur={() => hide(code)}
          />
        );
      })}
      {hover ? <TipCard tip={hover} /> : null}
    </div>
  );
}
