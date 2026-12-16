# Session log 2026-12-16

Close of the XQ preview ship. No new page code today.

## Already on main

Pushed 2026-12-15 to `https://github.com/MDGhostSignal/web.git` `main` (`1f09b94..f1b6e94`). Vercel deploys that branch to `https://www.ghostsignal.cloud`.

- `a70763a` — `feat(xq): put the Architect mesh on the preview hero`
- `f1b6e94` — `docs: note the XQ preview ship`
- Same commits are on `feature/xq-preview-tease`.

Live route: `https://www.ghostsignal.cloud/xq-preview`.

The hero is the still Architect mesh (`/images/xq-preview/statues/meshes/architect.glb`) with the eight-point star on the raised hand. The sunrise film is unmounted. The map uses the transparent plates in `/images/xq-preview/statues/map/`. After the deploy, that GLB returned 200. The page route returned 200.

Checks before that push, from `apps/web`: `npm run typecheck` passed, Stylelint on `src/app/xq-preview/page.module.css` passed, `npm run assets:audit` passed (148 referenced public assets).

Earlier notes: `docs/SESSION_LOG_2026-12-14.md` and `docs/SESSION_LOG_2026-12-15.md`.

## Local

- Dev server on port 3000 was stopped when it hit its runtime limit. The watcher was stopped after that. Production was not affected.
- `AGENTS.md` still has a trailing-newline edit written by `next dev`. Left unstaged.

## Left untracked

Not part of this ship. Do not add them unless asked:

- Opaque statue plates, `statues/hero/`, `architect-hero*.png`, `xq-preview/hero.jpg`, `xq-preview/hero-homestead.jpg`
- Preview videos and stills, proposal cloud loops, Holly Mackle slide captures
- `apps/web/scripts/verify-*.cjs`, `apps/web/src/app/preview/creators-hero/FutureType.tsx`
- `apps/web/production/`, `production/`, older session notes and XQ language docs

## Open

- The other seven archetype meshes were not generated.

## Studio ART19 redirect path

Jack’s correction to the Studio migration checklist, item `2-redirect`, inside the step “The Big Step! Changing your address to the new ART19 RSS Feed URL.”

Previous copy told the host to point the 301 at “your new ART19 RSS (found at: Content > Feeds > Primary Feeds).”

Shipped copy:

Set a permanent “301 redirect” on your old host, pointing directly to your new ART19 RSS Feed URL (found at: Content > Distribution > Primary Feeds > RSS Feed URL).

The note under that item is unchanged: place the redirect 3 days before the next episode is published.

### Files

- `apps/web/src/app/studio/migration/MigrationGuide.tsx`
- `docs/SESSION_LOG_2026-12-16.md`

### Left out

- `AGENTS.md` — trailing newline from `next dev` only
- Untracked preview and proposal media, statue plates, verify scripts, `FutureType.tsx`, `production/`, and older notes

### Check

- Route: `/studio/migration` (Studio sign-in required). Local `http://localhost:3000/studio/migration` returned 307 to `/studio/login` without a session.
- From `apps/web`, `npm run typecheck` passed. Lint, lint:css, and assets:audit were not re-run. No CSS or public assets changed.
- Live page is `https://www.ghostsignal.cloud/studio/migration`. The HTML is behind Studio auth, so a public fetch cannot show the new sentence. Confirm by signing in after Vercel finishes.

## Architect mesh trial

A second Architect mesh, and a page to look at it. The preview hero still uses `architect.glb`.

- Imagine 3D stayed blocked. This Grok session is team `13b67590-2f9c-4bf2-8a1d-537b8b709f70` (`heymatvond@gmail.com`) with Zero Data Retention still on, so deferred 3D and video requests return 400.
- One Hunyuan3D-2.1 shape pass from the star-free plate: 531,604 faces, seed 11, octree 384, about 39 seconds. File: `apps/web/public/images/xq-preview/statues/meshes/architect-hunyuan.glb`.
- New route `/xq-preview/mesh-trial`. Left half is the name and description. Right half is the mesh, star still drawn in code. The page lists every character that has a `{slug}-hunyuan.glb`. Only the Architect file exists.
- The other seven were not generated. Hunyuan then returned “exceeded your ZeroGPU runs limit.”
- Next: Martin creates a Meshy account and exports the other seven. Drop each GLB in that meshes folder under `{slug}-hunyuan.glb` and the row appears.

### Files

- `apps/web/src/app/xq-preview/mesh-trial/page.tsx`
- `apps/web/src/app/xq-preview/ReformerBackdrop.tsx` (optional `src` and `placement`)
- `apps/web/src/app/xq-preview/page.module.css`
- `apps/web/public/images/xq-preview/statues/meshes/architect-hunyuan.glb`

### Left out

- `assets/xq-archetype-3d/` (gitignored vault)
- `AGENTS.md` trailing newline
- Untracked preview media, statue PNGs, verify scripts, and `production/`

### Check

- Local `http://localhost:3000/xq-preview/mesh-trial` returned 200. The GLB returned 200 (9,570,108 bytes). A desktop capture showed the 50/50 split.
- `npm run typecheck` passed. `npm run assets:audit` passed (149 assets). Full `npm run lint` still fails on pre-existing scripts and `<img>` warnings, not on this page. Stylelint still fails on a pre-existing `margin-left` in `SiteHeader.module.css`.

## Meshy set on the trial page

Martin added a Meshy Pro key as `MESHY_API_KEY` in `apps/web/.env.local`. That file stays gitignored. The key was not committed.

Seven locked plates went through Meshy 7.5, untextured, original pose, no remesh, no image enhancement. Each GLB is named `{slug}-hunyuan.glb` so the page can find it.

| Slug | Bytes |
|---|---|
| steward | 38,995,116 |
| shepherd | 30,302,556 |
| conservator | 72,015,180 |
| institution-builder | 54,236,512 |
| artisan-reformer | 39,764,312 |
| catalyst | 39,329,096 |
| designer | 47,411,052 |

A second Architect mesh used the same Meshy settings on `assets/xq-archetype-3d/architect/01-source/plate-no-star.png`. The page’s first row loads `architect-meshy.glb` (42,530,220 bytes). The older Hunyuan file stays in the meshes folder and is no longer the row’s source. The spinning star is drawn only when `showStar` is true, which is the Architect row and the preview hero. The other seven rows do not draw a star.

The page is `force-dynamic` and lists Architect first, then the other seven, each a 50/50 row. Local HTML at `http://localhost:3000/xq-preview/mesh-trial` included all eight mesh URLs.

### Files in this commit

- `apps/web/src/app/xq-preview/mesh-trial/page.tsx`
- `apps/web/src/app/xq-preview/ReformerBackdrop.tsx` (`showStar`)
- `apps/web/public/images/xq-preview/statues/meshes/architect-meshy.glb`
- `apps/web/public/images/xq-preview/statues/meshes/{steward,shepherd,conservator,institution-builder,artisan-reformer,catalyst,designer}-hunyuan.glb`
- `docs/SESSION_LOG_2026-12-16.md`

### Still left out

- `apps/web/.env.local`
- `assets/xq-archetype-3d/`
- `AGENTS.md` trailing newline
- Untracked preview media, statue PNGs, verify scripts, and `production/`

## Preview hero, map, and branding

Local work after `73dc710`. The archetype symbol plates are not part of this ship. That set is still open.

- `/xq-preview` hero uses the Meshy GLBs. Architect is `architect-meshy.glb` at 1.2 scale, top locked, extra height downward. The other seven load their Meshy files when a map figure is clicked or pinned. The star stays on the Architect.
- Field `#25262C` figure and ground, Mark `#BDBDBD` light. Schibsted Grotesk and Barlow on the page. The map board is Field. Eight figures share one canvas, centered on the grid nodes.
- Map figures and the hero yaw ±20° through center, about 36 seconds for a full pass. Film grain and a light-following color fringe sit on the hero canvas.
- `/xq-preview/mesh-trial` uses the same palette. The Architect row is twice as tall as the others.
- New route `/xq-branding`: design library and an Architect hero in the same palette. The fuselage drawing is gone. The dotted grid stays.

### Files

- `apps/web/src/app/xq-preview/page.tsx`
- `apps/web/src/app/xq-preview/page.module.css`
- `apps/web/src/app/xq-preview/PreviewHero.tsx`
- `apps/web/src/app/xq-preview/PreviewMap.tsx`
- `apps/web/src/app/xq-preview/MapMeshes.tsx`
- `apps/web/src/app/xq-preview/ReformerBackdrop.tsx`
- `apps/web/src/app/xq-preview/mesh-trial/page.tsx`
- `apps/web/src/app/xq-branding/page.tsx`
- `apps/web/src/app/xq-branding/page.module.css`
- `docs/SESSION_LOG_2026-12-16.md`

### Not shipped

- Archetype symbol plates (bowl, crook, shield, hammer, chisel, eye, star). Still in the Grok session image folder. Not concluded.
- `AGENTS.md` trailing newline
- `apps/web/.env.local`
- Untracked preview media, statue PNGs, verify scripts, and `production/`

### Check

- From `apps/web`, `npm run typecheck` passed.
- Local routes: `http://localhost:3000/xq-preview`, `http://localhost:3000/xq-preview/mesh-trial`, `http://localhost:3000/xq-branding`.

### Deploy status for `73dc710`

GitHub statuses for production deployment `8604989614` and preview `8605060011` are `failure`. Vercel project in those URLs is `rqindex` on the `ghostsignal` team (`dpl_3E7sjXk6HHhg8oWcykJ8RZWGAxvy` production, `dpl_zj6SpLL3Yi8461S15Zah4eQsViSB` preview). The log command is behind that team. This machine’s Vercel CLI is logged in as `hello-6738` on `mddmucs-projects`, so the logs were not readable here.

`https://www.ghostsignal.cloud` still returned 200, served from `fra1`. That is the last successful deployment, not `73dc710`.

## Preview field, map plates, grain

Close of 2026-12-16. The preview map is PNG plates again. The page stays on Field gray.

- Map slots were already on the crossings. The figures were drawn with the screen scale applied twice, so they sat up and to the right. Viewport math is CSS pixels again. The map itself no longer draws the GLBs. It uses the transparent marble plates, tinted Mist, with Field showing through the dark folds.
- Designer plate: the white gap beside the column, and the wedge under the writing arm, are cut out of `statues/map/designer.png`.
- Page ground is Field, not Paper. The hero field is transparent so a grayscale watercolor wash (`CloudWash`) shows behind the statue and the lower page. The wash is quiet.
- Film grain sits above the clouds and the statue, under the headline and the hero text. It reshuffles in place. It does not slide.
- Analog color fringe on the hero still starts with the pointer at the top of the frame.

### Files

- `apps/web/src/app/xq-preview/page.tsx`
- `apps/web/src/app/xq-preview/page.module.css`
- `apps/web/src/app/xq-preview/PreviewHero.tsx`
- `apps/web/src/app/xq-preview/PreviewMap.tsx`
- `apps/web/src/app/xq-preview/MapMeshes.tsx`
- `apps/web/src/app/xq-preview/ReformerBackdrop.tsx`
- `apps/web/src/app/xq-preview/CloudWash.tsx`
- `apps/web/src/app/xq-preview/PageGrain.tsx`
- `apps/web/public/images/xq-preview/statues/map/designer.png`
- `docs/SESSION_LOG_2026-12-16.md`

### Not shipped

- `XQ Branding/artstyle/` notes and the 1920×1080 cityscape. Local only. Not on the site.
- Archetype symbol plates. Still open.
- `AGENTS.md` trailing newline, `.env.local`, untracked preview media, `production/`.

### Check

- Map, grain, clouds, and the cityscape were checked in the browser or by pixel measure during the session.
- Typecheck was not re-run for this close.
