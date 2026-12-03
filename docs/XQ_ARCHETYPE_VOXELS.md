# XQ archetype voxels (locked)

This is how the eight archetypes are drawn on the website.

Both scales use the locked dust-fine cloud: drifting voxels at 75% of the solid voxel size, sample width 225, depth 14, thickness 10. The Architect star spins. Reduced motion turns the drift and the spin off.

| Scale | Where | Voxel |
|---|---|---|
| Hero | Preview hero, `/xq-preview/characters` large figures | Cube |
| Normal | Preview map, the characters-page row labeled “All eight” | Cube |

The preview hero, and only that hero, eases voxels away from the pointer and lets them settle back. That push is locked. It pauses while the page scrolls. The map uses the same cubes at the lighter sample width so it does not animate every voxel.

The code lock is `VOXEL_SCALE` in `apps/web/src/app/xq-preview/ArchitectVoxels.tsx`.

`solid` and `dust` stay in that file as earlier looks. They are not the depiction. A sphere test was tried and rejected.

Source silhouettes: `apps/web/public/images/xq-preview/voxels/`.
