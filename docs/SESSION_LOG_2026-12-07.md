# Session log 2026-12-07

## XQ preview hero lighting

- Preview hero only. A warm key walks the dust cubes, a cool rim sits behind the figure, and a small ember breathes at the torso. Reduced motion holds the lights still.
- Map figures, the characters lineup, and the invitation figure keep the even light.

## XQ preview responsive layout

- From 1100px down, the hero is two columns. “With Whom Do You Belong?” leads. The pairing block stays under it.
- Phones: the voxel container is the first screen (full width, `100svh`). The figure is centered at that height. A 50vw white panel (about 72% white) covers the left half. Body copy is 14px and stays inside that panel, with inset padding.
- The email field stacks with Notify me and is a fixed 48px pill, the same height as the button.
- Tablets keep the figure in the right half, fitted to the column.
- Around 700–1200px wide and under 920px tall (the 1100×840 break), copy is capped at half the screen. The voxel box is fixed to the top of the right half. The star and head sit at the top of that half, and the figure is scaled to the column width.
- Map: labels scale. At 1100px and below, and on a coarse pointer, hover is off. A tap opens the card. A second tap closes it. Wide mouse still hovers. Map panel background is 75% white so the hero voxel barely shows through.
- Intro line says “Choose a figure.”

## Files

- `apps/web/src/app/xq-preview/ArchitectVoxels.tsx`
- `apps/web/src/app/xq-preview/ReformerBackdrop.tsx`
- `apps/web/src/app/xq-preview/PreviewMap.tsx`
- `apps/web/src/app/xq-preview/page.tsx`
- `apps/web/src/app/xq-preview/page.module.css`

## Validation

- `npm run typecheck` from `apps/web`.
- Stylelint on `src/app/xq-preview/page.module.css`.
- `npm run assets:audit` from `apps/web`.
- Checked in the browser at phone width, 960×1440, and the short 1100-wide layout.

## Left out

- `AGENTS.md` (dev newline only).
- Untracked preview media, proposal clips, verify scripts, production folders, and older notes.

## Open

- Light intensities were not retuned after the responsive pass.
- Very narrow map figures can still overlap. The tap card carries the reading.
