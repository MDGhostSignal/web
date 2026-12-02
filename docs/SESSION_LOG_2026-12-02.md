# Session log 2026-12-02

Invitation proof band for Mike, on the shared shell used by `/invitation` and `/invitation/creators`. Dev server for review: `http://localhost:3001` (port 3000 was a different app).

Merged to `main` and pushed. Live deploy follows `main`. Also on that push: `619cab7` (Tara Sun, Life Giving Pages, current rooms) and `e45a760` (architect on the XQ preview page). Those two were already on `feature/xq-preview-tease` and were not on `main` before this.

## Proof copy

- Replaced the placeholder stats (`00×`, `00%`, `00`) and the three "Brand · Room" cards.
- Three claim tiles, same card as How We Do It (dotted violet mark, lift, shadow, violet border on hover):
  - The right people show up
  - Brands come back
  - We tell you what missed
- Closer: "We are early. We are growing. We are learning."

## Pair cards

- Three pairs on one row. Each pair is two roster-sized cards overlapping like a two-card carousel. Creator starts in front, brand sits behind, offset and turned.
- Click swaps which card is in front. Click again swaps them back.
- Outcomes under the pairs, from the existing proof sheet:
  - Sunshine In My Nest and Tektones — Positive. Conversions still coming in (no multiplier on file).
  - The Habit and Global Counseling Network — 1.5× return, 50% traffic lift.
  - The Biblical Mind and MatchGrant — 7× return on conversions.
- The pair deck had used a missing `--gs-n-420`, so its height collapsed and the cards painted over the Snowdrift line. Height is now `--gs-n-448`, and the proof band clips overflow.

## Banners

- The Habit: Jonathan Rogers photo from thehabit.co (`the-habit-bg.jpg`). Podcast cover stays the logo.
- Global Counseling Network: portrait from globalcounselingnetwork.com (`global-counseling-network-bg.jpg`). Not on the roster; the pair card uses the existing GCN mark.
- MatchGrant: dashboard image from matchgrant.co (`matchgrant-bg.png`), replacing the color gradient. Same image on the roster card.

## Snowdrift line

- Invitation Snowdrift card now reads: "While you are here, check out Snowdrift, where we gather thoughts and insights for a community of worldmakers. Join us and be part of a bright future."

## Also in this commit, left uncommitted on 2026-12-01

- "How we do it" title is "World-Making Community" on both invitation pages.
- "Find my match" on What Is This points at `/invitation`.
- Tara Sun and Life Giving Pages roster images.

## Files

- `apps/web/src/app/invitation/InvitationShell.tsx`
- `apps/web/src/app/invitation/ProofPairs.tsx`
- `apps/web/src/app/invitation/RosterCarousel.tsx`
- `apps/web/src/app/invitation/page.module.css`
- `apps/web/src/app/invitation/page.tsx`
- `apps/web/src/app/invitation/creators/page.tsx`
- `apps/web/src/app/invitation/invitationShared.ts`
- `apps/web/src/app/what-is-this/WhatIsThisPage.tsx`
- `apps/web/public/images/invitation/roster/the-habit-bg.jpg`
- `apps/web/public/images/invitation/roster/global-counseling-network-bg.jpg`
- `apps/web/public/images/invitation/roster/matchgrant-bg.png`
- `apps/web/public/images/invitation/roster/tara-sun-logo.jpg`
- `apps/web/public/images/invitation/roster/tara-sun-bg.jpg`
- `apps/web/public/images/invitation/roster/life-giving-pages-logo.jpg`
- `apps/web/public/images/invitation/roster/life-giving-pages-bg.jpg`
- `docs/SESSION_LOG_2026-12-01.md`
- `docs/SESSION_LOG_2026-12-02.md`

## Validation

- Stylelint on `page.module.css` passed. ESLint on `ProofPairs.tsx` passed.
- `http://localhost:3001/invitation` returned 200 with the proof copy and pair markup.
- Typecheck, full lint, and assets:audit were not run.

## Left untracked

Preview videos and stills, proposal clips, `apps/web/production/`, `production/`, Holly Mackle slide checks, verify scripts, and older session logs from 2026-10-08 and 2026-11-20. `AGENTS.md` only lost a trailing newline from `next dev`.
