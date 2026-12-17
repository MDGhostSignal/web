# Session log 2026-12-17

XQ preview hero. Shipped on `feature/xq-preview-tease` and `main`.

## What is live

`/xq-preview` hero only. The map and everything under it are unchanged.

- Figure and field are both `#08090c`. No ambient light and no parked key on the hero, so the statue stays in the dark until the pointer reaches it.
- The pointer light has no hard cutoff. Decay `4.5` keeps the pool tight. The center stays as bright as the old decay-2 light.
- The wall is a painting, square to the camera and slightly past the frame: a near-black court, columns at the sides, and a smaller, dimmer gold hole in the sky. File: `apps/web/public/images/xq-preview/hero-court.jpg`. The wall color is `#c4c4c4` so the gold stays quiet and the black stays black.
- Edges near the pointer pick up a soft gold fringe, not red/blue. Peak mix is `0.55`.
- Narrow screens, machines with four cores or fewer, and machines with 4 GB or less skip the extra color pass, render at 1:1, simplify the cloud wash, and hold the page grain still. The hero stops while it is off screen. Both canvases stop while the tab is hidden.

`/xq-branding` still has its standing light. It shares the wall and the shorter pointer, not the hero painting. `/xq-preview/mesh-trial` is removed so that route is not deployed.

## Files

- `apps/web/src/app/xq-preview/PreviewHero.tsx`
- `apps/web/src/app/xq-preview/ReformerBackdrop.tsx`
- `apps/web/src/app/xq-preview/CloudWash.tsx`
- `apps/web/src/app/xq-preview/PageGrain.tsx`
- `apps/web/src/app/xq-preview/renderBudget.ts`
- `apps/web/public/images/xq-preview/hero-court.jpg`
- `docs/SESSION_LOG_2026-12-17.md`

## Follow-up

The mesh trial route is deleted. `architect-hunyuan.glb` and `architect.glb` go with it. They were only used there. The preview hero still serves the seven Hunyuan meshes and `architect-meshy.glb` from `public/`. Those stay, and they are the large files.

The map board is 80% of the content width above 1100px, centered. Below that it stays full width so the figures still fit.

## Mobile

Below 760px the hero is its own screen. The painting is full width and starts at the top. The statue is larger and sits lower. The first text block, including “With whom do you belong?”, overlays the bottom of that screen. The pairing block is hidden. The fade into the page gray is the bottom 6% of that screen. Map figures are 13.6% of the board, and the axis words are hidden. The pointer light is a slight warm gray, `#D6C7A2`.

## Architect star

The flat equal-point star is gone. Meshy 7.5 built `architect-star-meshy.glb` from the plate, untextured, no remesh, no image cleanup. The first still cut off the lower tip, so the mesh was blunt. A second still kept the full bottom point. The star is half the first size and sits just above the raised hand.

## Dev server

`/xq-preview` returned 500 because `what-is-this/page.module.css` had bare `:global()` selectors. `.valuesBinaryRoot` and `.harmonyOrbsRoot` are module classes now, and the two components use them. The preview returned 200 after that.

## Preview after the star

The preview statue does not sway. The star still spins in place. The gold fringe is half as strong (`0.275`). The pairing headline is “The World is made by partnering well.” The statue fades in over 2.6 seconds after it is placed. The landing headline types on, one character at a time, with a caret, in the same manner as the Blackwave hero.

The mesh trial page is restored only on the local dev server. It is not in this commit.

## Thursday meeting

Two hours on the next phase and the operating drafts. Full note: `docs/MEETING_2026-12-17.md`.

Brand outreach is the near-term priority. XQ and Studio continue beside it. Jack’s six-month roles draft is a discussion starter, not the structure. Eighty brands a month was an illustration, not a quota and not a date. XQ visuals were encouraged. Scoring and some site copy stay open. No rollout and no final ownership. Next conversation is December 21, using both drafts and the Flow doc’s reflection questions. No review deadline. Enneagram results go to Jeremy by email, no deadline. Jack will try to share the BBC documentary Why Beauty Matters.

## Relief study

`/xq-preview` is unchanged. `/relief` is a noindex copy of that page. The hero is three Meshy relief meshes (left, center, right) from an approved 1920×1080 marble mural: Architect in the center, columns, birds, flowers, stars, and astrological symbols. A flow map lifts each mesh’s own Z from 5% to full under the pointer. The disk is 15% smaller than the first Immersive Garden falloff, and the edge eases out. Flat stone and the field are both `#e4e0da`. The lifted stone keeps that white and shows form with light and shadow. Launch-video reel research is parked in workspace memory, not built.

## Left out

Untracked preview videos, proposal media, verify scripts, `production/`, `FutureType.tsx`, and the older statue stills were not part of this pass.
