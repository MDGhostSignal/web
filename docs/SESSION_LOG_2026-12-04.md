# Session log 2026-12-04

## Studio migration nav

- `/studio/migration` chapter links are a sticky left rail. The current section fills in as the page scrolls. Narrow screens keep a sticky row instead.
- The three programmatic steps sit in one row. The network-default note sits in a highlighted panel to their right, with a red cross, a green check, and a double green check on the three choices.
- The Brands sidebar shot stays at 150px so it is not scaled up.
- Files: `MigrationGuide.tsx`, `migration.module.css`. Signed-in page was not opened from here.

## Invitation XQ tile and Snowdrift

- Shared shell for `/invitation` and `/invitation/creators`. No separate creators markup.
- XQ map and wordmark removed. Architect voxel sits in front of a 1024px outline, the same width as the Snowdrift card. The outline hugs the copy: top near the raised elbow, bottom one pad under the button.
- Headline is theme 4xl bold. Body copy is founder-bio size and wraps to the headline width. Button reads "Learn about the XQ".
- Snowdrift lede breaks after "insights". Repeat Buys has the violet line "Audiences have responded".
- Snowdrift card: "Check out Snowdrift", the world-makers line, "Join us and be part of a bright future.", button "I'm in."
- Files: `InvitationShell.tsx`, `invitation/page.module.css`.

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

## Invitation diner hero

- `/invitation` hero is a silent 1920×1080 loop of the night diner (Urvish Oza still). No controls. Creators stays on the cloud field.
- The frame is the original picture cropped to 16:9 from the top, so the clip sits flush in the hero. No added sky band and no cream scrim.
- Headline, body, and the signal line are white and left-aligned, sitting in the dark sky. The spinning mark is the white version at half size (56px).
- On both invitation pages the bottom nav is off-screen on load and only returns on scroll up.
- Files: `HeroBackgroundVideo.tsx`, `InvitationShell.tsx`, `invitation/page.tsx`, `invitation/page.module.css`, `SiteHeader.tsx`, `public/videos/invitation-diner-hero.mp4`, `.webm`, and the poster.
