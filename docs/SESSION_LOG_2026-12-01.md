# Session log 2026-12-01

## Invitation page (Mike) — still uncommitted

- Tara Sun and Life Giving Pages are on the roster, with logo and banner images.
- Creator cards show one estimated monthly audience, with no platform name.
- "How we do it" title is "World-Making Community" on both invitation pages.
- "Our Current Rooms" was removed. A proof band under How We Do It uses placeholder numbers.
- "Find my match" on What Is This points at `/invitation`.

Files: `apps/web/src/app/invitation/RosterCarousel.tsx`, `InvitationShell.tsx`, `invitationShared.ts`, `page.module.css`, `page.tsx`, `creators/page.tsx`, `apps/web/src/app/what-is-this/WhatIsThisPage.tsx`, roster images under `apps/web/public/images/invitation/roster/`.

Typecheck, lint, lint:css, and assets:audit were not run on this pass. These files were left out of `e45a760`.

## XQ preview star

- Split the architect's star into `apps/web/public/images/xq/architect-star.svg` (same viewBox) and removed those paths from `architect.svg`.
- The star sits in the figure's idle wrapper, so it still scrolls and bobs with her. Its own animation is a 56s rotation and a scale from 1 to 1.04.
- Reduced motion turns that animation off.
- Typecheck passed. `lint:css` still fails on an existing `margin-left` in `SiteHeader.module.css`, unrelated to this change.
- Moved the architect and the line layer from `right: -8vw` to `right: 0` so the figure is no longer clipped on the right.
- Shifted only the line layer to `right: -42vw` so the strokes end near the screen center. Removed the duplicate stroke band from `architect.svg`.
- The star also drifts up and to the left, then back, on a 9s loop (`starDrift`), separate from the slow spin.

Pushed on `feature/xq-preview-tease` as `e45a760`. Not merged to `main`.
