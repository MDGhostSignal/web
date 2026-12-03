# Session log 2026-12-03

## XQ preview teaser mark

- Replaced the hero subheadline "Under Construction." with a dashed "Coming soon" status chip so the page reads as a preview, not a finished section heading.
- Files: `apps/web/src/app/xq-preview/page.tsx`, `apps/web/src/app/xq-preview/page.module.css`.
- Validation: Stylelint on the CSS module passed. Dev server at `http://localhost:3000/xq-preview` returned the new copy. Desktop screenshot of the hero confirmed the chip under the headline.

## Invitation campaigns (Mike)

- Label above the proof pairs: "Some of our completed campaigns".
- A violet line joins each card stack to its own result.
- Sunshine / Tektones result: "The brand likes the audience".
- The Habit is now paired with Etkin Designs, result "3× website traffic lift".
- Proof band top padding reduced.
- Creator audience numbers left unchanged, pending a discussion.
- Files: `InvitationShell.tsx`, `ProofPairs.tsx`, `invitation/page.module.css`.
- Both `/invitation` and `/invitation/creators` returned the new copy. Desktop screenshot confirmed the lines and labels.
- Swapped the proof band so completed campaigns sit above "What the work has done".

## XQ preview pairing headline

- Broke "The world is made in the pairing" after "made,".
- File: `apps/web/src/app/xq-preview/page.tsx`.
- Desktop screenshot confirmed the two-line break.

## XQ preview plates

- Shipped the eight finished archetype webps to `apps/web/public/images/xq-preview/archetypes/`.
- Replaced the icon map with a 4×2 figure grid, and drew a new Continuity/Change field that keeps the dotted grid and uses the same figures.
- Hover shows the name, the live tagline, who the figure embodies, and the locked “You belong…” line.
- Pairing orbit uses the Steward and Architect plates.

## XQ preview voxels

- Hero architect is the locked `dustFine` look: drifting voxels, cubes at 75% of the solid size, star spins above the raised hand.
- Saved looks remain in `ArchitectVoxels.tsx`: `solid` and `dust`.
- Eight character SVGs live in `apps/web/public/images/xq-preview/voxels/`.
- Map figures are the half-voxel build of those characters, with a lift and drop shadow on hover.
- Pairing orbit next to the second headline was removed.
- New page `/xq-preview/characters` shows all eight at the locked hero look.
- Map figures now use that same dust-fine build. The characters page shows each one at the hero’s on-screen size, one figure per screen.
- `/xq-preview/characters` ends with one normal-scale row of all eight, and a fixed right-hand dot nav jumps to each character and to that row.
- Locked depiction, recorded in `docs/XQ_ARCHETYPE_VOXELS.md` and `VOXEL_SCALE`: hero scale is a sphere per voxel, normal scale is a cube per voxel. Preview hero and the large characters use spheres. The map and the characters-page row use cubes. The spheres test route was removed.
- Files: `apps/web/src/app/xq-preview/**`, `apps/web/src/app/xq-preview/characters/**`.
