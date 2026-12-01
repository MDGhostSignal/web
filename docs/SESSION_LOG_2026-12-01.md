# Session log 2026-12-01

## Invitation page (Mike)

- Added Tara Sun and Life Giving Pages to the invitation roster. No logos yet, so the cards use the monogram.
- Creator cards can show an Instagram followership line. Tara Sun is set to 1.2M from her public podcast Instagram. The other creator counts are not filled in.
- Added an "Our Current Rooms" band under "How we do it" on both `/invitation` and `/invitation/creators`.

Files: `apps/web/src/app/invitation/RosterCarousel.tsx`, `InvitationShell.tsx`, `invitationShared.ts`, `page.module.css`.

Checked both routes return 200 on the local dev server. Typecheck, lint, lint:css, and assets:audit were not run.

## XQ preview star

- Split the architect's star into `apps/web/public/images/xq/architect-star.svg` (same viewBox) and removed those paths from `architect.svg`.
- The star sits in the figure's idle wrapper, so it still scrolls and bobs with her. Its own animation is a 56s rotation and a scale from 1 to 1.04.
- Reduced motion turns that animation off.
- Typecheck passed. `lint:css` still fails on an existing `margin-left` in `SiteHeader.module.css`, unrelated to this change.
- Moved the architect and the line layer from `right: -8vw` to `right: 0` so the figure is no longer clipped on the right.
- Shifted only the line layer to `right: -42vw` so the strokes end near the screen center. Removed the duplicate stroke band from `architect.svg`.
- The star also drifts up and to the left, then back, on a 9s loop (`starDrift`), separate from the slow spin.
