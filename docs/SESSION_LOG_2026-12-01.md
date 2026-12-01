# Session log 2026-12-01

## Invitation page (Mike)

- Added Tara Sun and Life Giving Pages to the invitation roster. No logos yet, so the cards use the monogram.
- Creator cards can show an Instagram followership line. Tara Sun is set to 1.2M from her public podcast Instagram. The other creator counts are not filled in.
- Added an "Our Current Rooms" band under "How we do it" on both `/invitation` and `/invitation/creators`.

Files: `apps/web/src/app/invitation/RosterCarousel.tsx`, `InvitationShell.tsx`, `invitationShared.ts`, `page.module.css`.

Checked both routes return 200 on the local dev server. Typecheck, lint, lint:css, and assets:audit were not run.
