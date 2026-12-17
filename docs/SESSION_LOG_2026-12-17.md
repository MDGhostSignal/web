# Session log 2026-12-17

XQ preview hero. Shipped on `feature/xq-preview-tease` and `main`.

## What is live

`/xq-preview` hero only. The map and everything under it are unchanged.

- Figure and field are both `#08090c`. No ambient light and no parked key on the hero, so the statue stays in the dark until the pointer reaches it.
- The pointer light has no hard cutoff. Decay `4.5` keeps the pool tight. The center stays as bright as the old decay-2 light.
- The wall is a painting, square to the camera and slightly past the frame: a near-black court, columns at the sides, and a smaller, dimmer gold hole in the sky. File: `apps/web/public/images/xq-preview/hero-court.jpg`. The wall color is `#c4c4c4` so the gold stays quiet and the black stays black.
- Edges near the pointer pick up a soft gold fringe, not red/blue. Peak mix is `0.55`.
- Narrow screens, machines with four cores or fewer, and machines with 4 GB or less skip the extra color pass, render at 1:1, simplify the cloud wash, and hold the page grain still. The hero stops while it is off screen. Both canvases stop while the tab is hidden.

`/xq-preview/mesh-trial` and `/xq-branding` still have their standing light. They share the wall and the shorter pointer, not the hero painting.

## Files

- `apps/web/src/app/xq-preview/PreviewHero.tsx`
- `apps/web/src/app/xq-preview/ReformerBackdrop.tsx`
- `apps/web/src/app/xq-preview/CloudWash.tsx`
- `apps/web/src/app/xq-preview/PageGrain.tsx`
- `apps/web/src/app/xq-preview/renderBudget.ts`
- `apps/web/public/images/xq-preview/hero-court.jpg`
- `docs/SESSION_LOG_2026-12-17.md`

## Follow-up

The mesh trial page was reading the `meshes` folder with `fs.existsSync`, so Vercel packed the GLBs into the function (319 MB, over the 250 MB limit). The page now lists the eight characters in code and is static. The GLBs stay in `public/` and are not part of the function.

The map board is 80% of the content width above 1100px, centered. Below that it stays full width so the figures still fit.

## Left out

Untracked preview videos, proposal media, verify scripts, `production/`, `FutureType.tsx`, and the older statue stills were not part of this pass.
