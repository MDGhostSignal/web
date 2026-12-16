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
