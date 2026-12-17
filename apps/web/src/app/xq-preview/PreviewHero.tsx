"use client";

import type { ArchetypeCode } from "@/lib/xq/constants";

import { useHeroFigure } from "./HeroFigure";
import { ReformerBackdrop } from "./ReformerBackdrop";

/**
 * Figure and field are the same black. Nothing holds the statue out of
 * the dark until the pointer reaches it. Mark stays the light color.
 */
const XQ_PALETTE = {
  field: "#08090c",
  figure: "#08090c",
  light: "#BDBDBD",
  lightIntensity: 46,
};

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

export function PreviewHero() {
  const { code } = useHeroFigure();
  return (
    <ReformerBackdrop
      src={MESH[code]}
      showStar={code === "X-S-L"}
      figureScale={code === "X-S-L" ? 1.2 : 1}
      growDown={code === "X-S-L"}
      analog
      sway
      flush
      transparentField
      pointerReveal
      court="/images/xq-preview/hero-court.jpg"
      palette={XQ_PALETTE}
    />
  );
}
