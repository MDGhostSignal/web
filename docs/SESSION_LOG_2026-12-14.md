# Session log 2026-12-14

## XQ preview hero clip

- The hero figure is drawn 120% of the right-hand column and pinned to the right. That column used `overflow: hidden`, so the left of the box, including the Architect star, was cut off.
- `.reformerField` now uses `overflow: visible` in the base rule and in both hero breakpoints in `apps/web/src/app/xq-preview/page.module.css`.
- Checked at `http://localhost:3000/xq-preview` in a 1440-wide headless capture. The star's left points are in frame. On a 390-wide phone the figure still sits in the right half, so the body is cropped there by the column width.
- Stylelint on `src/app/xq-preview/page.module.css` passed.

## Map statue backgrounds

- The eight map plates had an opaque white field. New transparent copies are in `apps/web/public/images/xq-preview/statues/map/`. The source files in `statues/` are unchanged.
- `PreviewMap.tsx` now points the map at those copies. Checked each figure composited on the page's pale ground.

## Hero plates and relief mesh

- `grok-imagine-3d` is listed for the team and still returns 400: zero data retention blocks deferred 3D jobs. The Blackwave vessel was a single GLB in one WebGL view (`site/assets/copv-15l.glb`, pixel ratio capped).
- Hero-scale PNGs, 2496×3744, are in `apps/web/public/images/xq-preview/statues/hero/`. They are enlargements of the transparent map plates. The source files in `statues/` are unchanged.
- A local relief mesh was rejected. `StatueRelief.tsx` was deleted. The hero is the flat Architect plates again.

## three.ws Architect proof

- Three `mesh_forge` calls with the Architect JPEG (`xq-architect-proof-1` through `-3`) returned `provider_error` and no job id. Receipts `rr_Fos8WweutTTefLcdhEoaAw`, `rr_GhG9qCCuPfhXbPNUuVgRhW`, `rr_E3prD3qsBPLNGiphxcVagB`. Brief skipped, which is normal for a reference image. Mesh missed. The public sentence is "Could not generate the model right now."
- Live `GET /api/gpt-forge?health=1` at 2026-12-14T18:28Z: every photo worker (TRELLIS.2, self-host TRELLIS, Hunyuan3D, Pixal3D, TripoSG) is unconfigured. NVIDIA TRELLIS is up and is text-only. Forcing Hugging Face returned `region_restricted`.
- The Architect mesh was rebuilt from `statues/architect.png` on Hunyuan3D-2.1 at 80 steps and octree 512, after the floating star was removed from the plate. The GLB is `apps/web/public/images/xq-preview/statues/meshes/architect.glb`, about 16 MB, 907,068 faces. Four stray single faces were dropped. The figure stays still, turned about 30° so the chest matches the plate. A separate eight-point star, every tip the same length, sits above the raised hand and turns slowly in its own plane, like a wheel. The sunrise video is unmounted. The room box is gone. The hero is a stone-900 field. The facet pass was removed. The hero uses the smooth high-detail mesh again at world height 1.476, raised slightly. The star is scale 0.92 and its lower tip rests on the raised hand. The stone is `--gs-tw-stone-900`, and a point light follows the pointer. Checked at `http://localhost:3000/xq-preview`. The other seven were not generated.

## Commit

Committed on 2026-12-15. See `docs/SESSION_LOG_2026-12-15.md` for what went in and what stayed unstaged. Not pushed.
