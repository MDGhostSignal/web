# Session log 2026-12-15

Resume of the 2026-12-14 XQ preview work. That day's notes stay in `docs/SESSION_LOG_2026-12-14.md`. This file is the handoff. No push.

## What is on the page

Route: `/xq-preview`.

- The sunrise film is unmounted. `page.tsx` no longer renders `HorizonFilm`.
- The hero is one still Architect mesh, `public/images/xq-preview/statues/meshes/architect.glb` (~16 MB, 907,068 faces), drawn by `ReformerBackdrop.tsx`.
- The figure faces the camera (asset front is -Z). World height 1.476. Stone is `#1c1917` (`--gs-tw-stone-900`). Pixel ratio is capped at 1.5. A point light follows the pointer.
- An eight-point star, every tip the same length, sits on the raised hand and turns in its own plane. Scale 0.92.
- The hero column uses `overflow: visible`, so the star is not clipped at 1440px. On a 390-wide phone the figure still sits in the right half.
- The eight map plates use the transparent copies in `public/images/xq-preview/statues/map/`. `PreviewMap.tsx` points `SHARPIE_STILL` at those files. The opaque plates in `statues/` are unchanged and are not what the map renders.

## Checked

- Dev server: `http://localhost:3000` from `apps/web` (`npm run dev -- --port 3000`).
- Hero at 1440×900: headline, Coming Soon copy, statue, and star are in frame.

## Commit

Code, the map plates the page loads, `architect.glb`, and these two session logs.

Left unstaged on purpose:

- `AGENTS.md` (newline only, rewritten by `next dev`)
- `public/images/xq-preview/hero.jpg` and `hero-homestead.jpg` (nothing in `src` references them)
- Opaque `statues/*.png`, `statues/hero/`, and `architect-hero*.png` (not loaded by the page)
- Other untracked preview videos, proposal stills, Holly slides, `apps/web/production/`, `production/`, and verify scripts

## Open

- The other seven archetype meshes were not generated.

## Ship

- Typecheck passed. Stylelint on `src/app/xq-preview/page.module.css` passed. `assets:audit` passed (148 referenced public assets).
- Pushed `a70763a` and this note to `main`. Live page: `https://www.ghostsignal.cloud/xq-preview`.
