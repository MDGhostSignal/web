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
- Locked depiction, recorded in `docs/XQ_ARCHETYPE_VOXELS.md` and `VOXEL_SCALE`: hero scale and normal scale both use a cube per voxel. The sphere test was rejected.
- `/xq-preview/characters` headline is “3D voxel animation”. The subheadline is gone. Each large figure’s name uses the hero H1 and sits at the top of the bottom third.
- Each large figure has a rounded band one-third of its height, centered, nearly full width, colored from that character’s original SVG tile.
- The hero behind the headline shows the GhostSignal mark built from the same drifting cubes, placed to the right of the title.
- Preview hero architect no longer parallax-scrolls. On that page only, the pointer eases nearby voxels aside and they settle back when the pointer leaves. Push distance is locked at twice the first pass. The push pauses while the page scrolls. Map figures are packed cubes with a gray hover shadow. Pairing copy shares the headline’s left edge and sits below it. The map starts under the figure.
- Below 800px the preview hero figure drops into the flow at 78vw, headlines scale down, and the pairing copy follows the figure. Desktop layout is unchanged.
- Shipped to `main` for team feedback on the characters.
- Files: `apps/web/src/app/xq-preview/**`, `apps/web/src/app/xq-preview/characters/**`.
