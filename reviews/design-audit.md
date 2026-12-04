# Design audit: The Nook On Five private-hire funnel

**Date:** 2 December 2026
**Scope:** the landing page and quiz funnel as built (mobile 375px and desktop 1440px), checked in the browser and in code.
**Skills used:** frontend-design (direction), web-design-guidelines (Vercel Web Interface Guidelines, fetched fresh), make-interfaces-feel-better, audit-as-a11y-eng, audit-as-design-eng. One combined report here instead of one file per skill.

## Revision, 4 December 2026: closer to the brand

Ed asked for the font, colours and imagery to match the brand, and sent the 2026 Corporate events pack. Changes since the audit below:

| Was | Now | Source |
| --- | --- | --- |
| EB Garamond headings | Cormorant Garamond, set at 600 | The face of the 2026 pack and of the website's headings |
| Near-white page `#FCFCFA` | Cream `#FBF8F3`, white cards | Website background; the pack's white menu cards |
| Bottle green `#1C3B31` headings | Sage-forest `#486854` (5.9:1 on cream) | The 2026 pack's titles |
| Claret `#8A2343` for "tap here" | Bottle green `#2A3F32` (11.3:1 with white text) | The website's footer green; claret isn't in the 2026 brand |
| Corporate and private dining photos, gallery | 2026 pack photos (originals pulled from the PDF) | Conferencing, Contents, In Good Company and Banquets pages |

Instrument Sans stays: it's the body font set in the website's Shopify theme.

## Verdict: approve (all findings below are fixed)

## Direction (frontend-design)

| Choice | Why |
| --- | --- |
| Near-white page `#FCFCFA`, bottle green `#1C3B31` from the logo, sage bands from the events pack | The venue's own colours; avoids the cream-and-terracotta default |
| Claret `#8A2343` used only for "tap here" (buttons, picked answers, progress) | One colour guides the eye to the next action |
| EB Garamond headings, Instrument Sans body | Garamond matches the pack's menu typography; the sans is sturdy at 17px+ on phones |
| Phones open on a real rooftop photo strip, then the headline, then question 1 | The view is what nobody else in Cheltenham has, and ad traffic sees it before the first tap |
| No all-caps eyebrows, middle-dot strings, stat strips, icon chips, arrow buttons or ambient motion | Generated-page tells |

## Findings and fixes

| # | Skill | Finding | Fix | Where |
| --- | --- | --- | --- | --- |
| 1 | audit-as-a11y-eng | Answer-card, radio and input borders were 2.5:1 against the page; WCAG 1.4.11 asks 3:1 for control edges | Card and input borders to ink/50 (3.2:1), radio rings to ink/60 | `src/components/funnel/Choices.tsx`, `Funnel.tsx` |
| 2 | web-design-guidelines (Typography) | Straight apostrophes, which EB Garamond draws as a tick ("Cheltenham's", "What's your total budget?") | Curly apostrophes in all visible copy; `&apos;` to `&rsquo;` | config, `Funnel.tsx`, `ThankYou.tsx`, `VenueInfo.tsx`, `privacy/page.tsx`, API messages |
| 3 | make-interfaces-feel-better (Typography) | EB Garamond defaults to old-style figures: the 7 and 9 in the callback day picker and prices dropped below the line | `font-variant-numeric: lining-nums` on Garamond headings | `src/app/globals.css` |
| 4 | audit-as-design-eng | Photo brightness boost tuned for Rhum's dark photos washed out The Nook's daylight ones | Removed; hover lift only | `Choices.tsx`, `VenueInfo.tsx` |
| 5 | audit-as-design-eng | Chef's Table read "Minimum spend … £1,000 minimum spend" | Dropped the repeat | config |
| 6 | audit-as-design-eng | "A look inside" opened on an outside shot of the building | Evening dining room leads; the garden wedding photo moved last | config |
| 7 | audit-as-design-eng | Third space card sat alone on a second row on desktop | Three columns when there are three spaces | `VenueInfo.tsx` |
| 8 | web-design-guidelines (Content) | Guest quotes had been reworded but sat in quotation marks | Verbatim from the events pack's "Comments & Reviews" page; lead quote shortened and set smaller on phones | config, `VenueInfo.tsx` |
| 9 | web-design-guidelines (Content) | Answer recap joined with middle dots | Commas | `Funnel.tsx` |

## Checked and passing

| Check | Result |
| --- | --- |
| Text contrast | Body 14.4:1, muted 7.1:1 (6.6:1 on cards), claret button text 8.7:1, sage band muted 6.6:1 |
| Hero photo on phones | Preloaded (LCP); 1px candidate on desktop, where it's hidden |
| Reviews | `figure` / `blockquote` / `figcaption`, section labelled by its heading |
| Inputs | Labels, `autocomplete`, correct `type` and `inputmode`, 16px+ text (no iOS zoom), errors linked with `aria-describedby` |
| Headings | One `h1` (sr-only after question 1 on phones), `h2` per section, `text-balance` / `text-pretty` |
| Motion | Only in response to taps; `prefers-reduced-motion` respected |
| Funnel end to end | Wedding, 41 to 80 guests, 17 Mar 2027, £3,000 to £6,000, Fri lunchtime callback: reached the mock GHL webhook as `qualified` with every field |
| Hard stop | Under £1,000 shows the "Private hire starts from £1,000" screen with Book a table and See our menus |

## Keyboard walkthrough (audit-as-a11y-eng)

| Step | Action | Expected | Handled |
| --- | --- | --- | --- |
| 1 | Tab from the top | Logo link, Call us, then the first answer | Yes |
| 2 | Arrow keys in a question | Moves between answers (native radios) | Yes |
| 3 | Space or Enter on an answer | Picks it and moves to the next question; focus goes to the new heading | Yes |
| 4 | Back button | Named "Back" for screen readers on phones, where the label is hidden | Yes |
| 5 | Submit with a bad email | Inline error, focus on the first bad field | Yes |
