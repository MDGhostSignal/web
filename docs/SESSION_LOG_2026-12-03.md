# Session log 2026-12-03

## XQ preview teaser mark

- Replaced the hero subheadline "Under Construction." with a dashed "Coming soon" status chip so the page reads as a preview, not a finished section heading.
- Files: `apps/web/src/app/xq-preview/page.tsx`, `apps/web/src/app/xq-preview/page.module.css`.
- Validation: Stylelint on the CSS module passed. Dev server at `http://localhost:3000/xq-preview` returned the new copy. Desktop screenshot of the hero confirmed the chip under the headline.

## Invitation campaigns (Mike)

- Label above the proof pairs: "Some of our completed campaigns".
- A violet line joins each card stack to its own result.
- Sunshine / Tektones result: "The brand likes the audience".
- The Habit is now paired with Etkin Designs, result "3× website traffic lift".
- Proof band top padding reduced.
- Creator audience numbers left unchanged, pending a discussion.
- Files: `InvitationShell.tsx`, `ProofPairs.tsx`, `invitation/page.module.css`.
- Both `/invitation` and `/invitation/creators` returned the new copy. Desktop screenshot confirmed the lines and labels.
- Swapped the proof band so completed campaigns sit above "What the work has done".

## XQ preview pairing headline

- Broke "The world is made in the pairing" after "made,".
- File: `apps/web/src/app/xq-preview/page.tsx`.
- Desktop screenshot confirmed the two-line break.
