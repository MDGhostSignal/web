# Session log 2026-12-09

## XQ preview hero

- `/xq-preview` hero plays `sunrise-v5.mp4` (the Prometheus sunrise film Martin supplied) full-bleed across the hero. `HorizonFilm` sets `playbackRate` to 0.5 and holds that rate across loop seeks so the slowdown is the media clock, not frame skipping.
- The film stays solid through the pairing copy and fades only in the last 32vh of the hero, into the pale page ground the map sits on.
- The Architect stop-motion sits in the right half of the hero, from the top of the section to the map, `object-fit: contain`, with a small top inset so the star is not clipped.
- Hero type is ivory on the dark field. Mid-width white copy scrims were cleared.
- Files: `apps/web/src/app/xq-preview/page.tsx`, `page.module.css`, `HorizonFilm.tsx`, `apps/web/public/images/xq-preview/sunrise-v5.mp4`.

## XQ preview map

- Map figures are the eight locked Sharpie stills (`/images/xq-preview/sharpie/*.png`), not the stop-motion loops. Width stays 6.5% of the map (7% below 1100px), half the earlier loop size.
- File: `apps/web/src/app/xq-preview/PreviewMap.tsx`.

## Shared-values reel (not committed)

- Spoken draft lives at `production/shared-values-reel/SCRIPT.md`. Two-minute glimpse: Greece, Rome, the Christian inheritance named once, France as the citizen, democracy as the thread, then an invitation to world-making.
- Acemoglu on camera stays one sentence inside the 2011 MIT lectures 12–14. No “exponentially.” The `production/` folder stays untracked.

## Checks

- Looked at in the browser on `http://localhost:3000/xq-preview` through the day (hero fit, film, fade).
- From `apps/web`: `npm run typecheck` passed. `npm run assets:audit` passed (139 referenced public assets).
- `npm run lint:css` still fails on the pre-existing `0px` fallback in `src/components/SiteHeader.module.css`. That file was not part of this work.

## Next

- Reel: decide France (Declaration vs cathedral), whether Acemoglu is spoken or a card, and who speaks, before any picture.
- Hero film speed and the map stills are the current preview.
