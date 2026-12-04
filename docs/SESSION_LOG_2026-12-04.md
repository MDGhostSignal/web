# Session log 2026-12-04

## Studio migration nav

- `/studio/migration` chapter links are a sticky left rail. The current section fills in as the page scrolls. Narrow screens keep a sticky row instead.
- The three programmatic steps sit in one row. The network-default note sits in a highlighted panel to their right, with a red cross, a green check, and a double green check on the three choices.
- The Brands sidebar shot stays at 150px so it is not scaled up.
- Files: `MigrationGuide.tsx`, `migration.module.css`. Signed-in page was not opened from here.

## Invitation XQ tile

- Shared shell for `/invitation` and `/invitation/creators`.
- Removed the XQ map and the XQ wordmark. Headline and lede are left-aligned. The preview architect voxel sits on the right of the tile.
- Files: `InvitationShell.tsx`, `invitation/page.module.css`.
- Local screenshot confirmed the figure, left headline, and no map.

## Studio ART19 tutorial — programmatic ad pool (Jack)

- New third chapter on `/studio/migration`, under the ad-marker steps: Programmatic Ad Pool.
- Jack's three steps, category definitions (approved / blocked / review), the network-default note, and the three summary choices.
- Screenshots from the desktop: brands nav and the category list, shipped as `public/images/studio/art19-tutorial/programmatic-brands-nav.png` and `programmatic-categories.png`.
- Files: `MigrationGuide.tsx`, `migration.module.css`, `studio/migration/page.tsx`.

## Marketplace ART19 checklist (Jack)

- New first tick on the creator ART19 Migration checklist: "Check with creator re-programmatic."
- "Default Ad Markers (Pre & Post)" is now the second tick: "Check With Creator Re: Default Ad Markers".
- A19Form and "4 & Creator as 'Owner'" follow those two. Existing marker ticks keep the same key.
- Files: `apps/web/src/lib/members.ts`, `apps/web/src/app/admin/marketplace/Art19MigrationChecklist.tsx`.

## Invitation copy (Mike)

- Brand page hero (`/invitation`) is now two lines: "For Brands" / "who create delight."
- `/invitation/creators` still uses "You're invited / to GHOSTSignal!".
- Sunshine In My Nest × Tektones result is the bold black line "Repeat Buys". The violet subtitle is gone on that pair. The other two pairs are unchanged.
- Files: `apps/web/src/app/invitation/page.tsx`, `InvitationShell.tsx`, `ProofPairs.tsx`.
- The three WhatsApp photos in Downloads (climbing wall, café window, group on the rocks) were not used. They are personal snapshots, not show or brand art.
