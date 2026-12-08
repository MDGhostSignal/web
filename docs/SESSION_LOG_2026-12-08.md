# Session log 2026-12-08

## Shipped

Sharpie stop-motion loops for all eight XQ archetypes, and the local XQ preview page now shows those loops instead of the voxel figures.

Each loop is twelve fresh whole-figure drawings in an APNG (120ms, looping). One object moves: Architect star, Artisan Reformer flame, Catalyst scroll, Conservator armillary, Designer sheet, Institution Builder mallet, Shepherd staff crook, Steward lantern flame. Feet are pegged. Ink is black at a shared median opacity so the loops match. The Conservator figure is scaled to about 95% of the canvas so it sits with the others.

The test page stays at `/xq-preview/sharpie` (noindex): Architect hero above a 4-by-2 grid of all eight loops, then the still Sharpie set.

`/xq-preview` (local, now this push) keeps the landing copy and the map. The hero is the Architect stop-motion, larger than the map cell. The eight map figures are the Sharpie loops. Choosing a figure still opens the same name and pairing card. `/xq-preview/characters` is still the voxel lineup.

## Locked frames

Session images, loop order:

- Architect: existing hero loop, unchanged today.
- Artisan Reformer and Catalyst: locked before today.
- Conservator: globe rings step 30° inside a fixed horizon ring. Median ink brought back to 226 after the 95% scale lightened it.
- Designer: `162`–`175`, then `177`. Pen edits were reverted; Martin corrected the frames by hand.
- Institution Builder: `192, 193, 208, 203, 196, 195, 197, 194, 202, 206, 205, 201`. Cloak hand stays at the chest.
- Shepherd: `209, 210, 211, 221, 213, 214, 215, 216, 246, 218, 219, 220`. `212` and `217` replaced because the staff drifted.
- Steward: `234, 248, 247, 249, 238, 239, 240, 241, 242, 243, 244, 245`. Lantern stays up by the chest. Each frame has its own flame. `235`–`237` replaced because the pose jumped.

## Files

- `apps/web/src/app/xq-preview/sharpie/page.tsx`
- `apps/web/src/app/xq-preview/sharpie/page.module.css`
- `apps/web/src/app/xq-preview/ReformerBackdrop.tsx`
- `apps/web/src/app/xq-preview/PreviewMap.tsx`
- `apps/web/src/app/xq-preview/page.module.css`
- `apps/web/public/images/xq-preview/sharpie/` (stills and the eight loops)
- `docs/SESSION_LOG_2026-12-08.md`

## Validation

From `apps/web`: `npx tsc --noEmit` passed after the preview swap. The preview HTML at `http://localhost:3000/xq-preview` references all eight stop-motion files. The Architect path appears twice (hero and map).

## Left out

Untracked preview videos, proposal media, `production/`, verify scripts, `FutureType.tsx`, and older session notes. `AGENTS.md` only lost a trailing newline from `next dev` and is not in this commit.

## Open

`/xq-preview/characters` still uses voxels. The map figures are the same loops as the grid, not a separate hero-scale drawing set. The enlarged Architect is the existing loop shown larger.
