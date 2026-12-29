# Private-hire lead funnel: The Nook On Five, Cheltenham

A reusable, multi-step enquiry funnel for venues. One question per screen, photo cards, auto-advance on tap, a qualification score, and delivery straight into a GoHighLevel workflow. One codebase serves many venues: each Vercel project picks a client config with `CLIENT_ID`.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Vercel. No CMS, no database.

```
Event type → Guests → Date / timeframe → Budget → Name, email, phone (+ optional call time) → Thank-you
```

**The Nook, brochure funnel (Dec 2026).** The page offers the private events brochure: no prices, minimum spends or package costs on the page, budget asked inside the funnel, under £1,000 still sent to the table-booking screen. The callback day step is off (`funnel.callback.optional`), so GHL gets `callback_day: "Any day"` and a call time from the contact step (default `Any time`). The brochure itself is emailed by the GHL workflow (first enquiry only, see GoHighLevel setup). The version before this is tagged `backup/pre-brochure-redesign`: `git checkout backup/pre-brochure-redesign -- .` restores it. Later the same month: question 1 on phones became a short photo band (logo, headline, `heroOffer`) over big two-column photo cards sized to fit the screen, with no progress bar until question 2, and `contact.hidePhone` took the call buttons and number off everything before the thank-you page (the number stays in the send-error message, on the thank-you page and the privacy page).

---

## Quick start

```bash
npm install
cp .env.example .env.local      # set GHL_WEBHOOK_URL (or use the mock below)
npm run dev                     # http://localhost:3000
```

Test without touching the CRM:

```bash
npm run mock:webhook            # prints every payload on http://localhost:4545/hook
```

Then set `GHL_WEBHOOK_URL=http://localhost:4545/hook` in `.env.local`. `FAIL_FIRST=2 npm run mock:webhook` makes the first two requests fail, to watch the retries work.

API checks (22 cases: outcomes, validation, bots, duplicates, rate limit) against a running server:

```bash
bash scripts/api-test.sh http://localhost:3000
```

---

## Adding a new venue

1. Copy `src/clients/the-nook/` to `src/clients/<new-id>/` and edit `config.ts`.
2. Put logos/photos in `public/clients/<new-id>/` (or use URLs from the GHL media library).
3. Register it in `src/clients/index.ts`.
4. New Vercel project from the same repo, with `CLIENT_ID=<new-id>` and that venue's `GHL_WEBHOOK_URL`.

The build fails with a clear message if a config is wrong (duplicate ids, bad colours, bad GTM id…), so mistakes never reach a live page.

### What the config controls

| Area | Fields |
| --- | --- |
| Venue | name, location, timezone, currency, website, privacy policy (optional: without one, the built-in `/privacy` notice is used) |
| Contact | phone (display + E.164), email, address, socials |
| Branding | light/dark logo, favicon, hero image, optional full-bleed `mobileHeroImage`, eyebrow, headline (`*words*` render in accent italics), subheadline, trust points, reassurance line, optional key facts (statement-style panel instead of the arched photo) and panel background photo. Optional `ctaTitle` (title over the first question and the closing section), `ctaText` (line under the first answers, desktop only), `ctaButton` (label of the buttons that return to the questions) and `heroOffer` (one line under the headline in the phone photo band, which then also carries the logo so question 1 starts high up the screen) |
| Theme | 10 colour tokens (+ optional panel / danger colours), display + body font (pick from `src/lib/fonts.ts`), light or dark mode, arched or rounded photo frames |
| Funnel | event types (with photos, as big cards, thumbnail rows or a 3-up photo grid: `eventLayout: "tiles"`), guest ranges, timeframes, exact-date toggle, budget ranges, callback days/slots (`callback.optional` drops the day step and makes the time a choice on the contact step), `submitLabel`, `thankYouNote`, optional per-step titles |
| Qualification | min guests, capacity, min budget, outcome for each rule, short-notice days. Event types can override min/max guests and min budget |
| Outcome copy | headline + body for each outcome (`{firstName}` placeholder) |
| Landing info | stats, trust badges, spaces with prices, about + features, package menus (tabs, optionally on a light "paper" band), entertainment price lists, gallery, how it works, FAQs, location. Shown below the funnel; each block is optional |
| Colour roles | `theme.colors.action` is the one colour for buttons, picked answers and progress, so the next step always stands out. `theme.colors.paper` is the palette for `tone: "paper"` sections |
| Way back to the questions | Once a visitor scrolls past the funnel, a bar with `branding.ctaButton` ("Check availability" by default) follows them (bottom on phones, top on desktop) until the closing call to action |
| Hard stop | `funnel.exit`: when the answers so far score `not_suitable`, the visitor sees this screen (alternatives + "Change my answer") instead of the next question. Nothing is sent to the CRM. Leave it out to let every enquiry through |
| Tracking | GTM id + optional first-party origin, Meta Pixel id, Consent Mode default, which outcomes count as conversions, hashed contact data for CAPI |
| SEO | title, description, noindex |

### How qualification works

Every range the guest picks has a `min` and `max`. Against each threshold the range is:

- **below**: the whole range is under the minimum → uses `belowMinGuests` / `belowMinBudget`
- **above**: the whole range is over capacity → uses `aboveMaxGuests`
- **borderline**: it straddles the line (e.g. "£2k – £5k" against a £3k minimum) → uses `borderline`

Exact dates sooner than `minLeadDays` use `shortNotice`, and any timeframe can force an outcome (e.g. "just browsing" → `needs_review`). The worst result wins: `not_suitable` > `needs_review` > `qualified`.

With `funnel.exit` set, the browser scores the answers after every step and stops at the first `not_suitable` (for The Nook: a budget under £1,000), firing a `funnel_exit` dataLayer event with the step and reason.

The browser never decides: the API re-scores every submission with the server's copy of the config. Every lead goes to GHL whatever the outcome, so the venue still sees low-budget enquiries and can choose what to do with them. The visitor never sees an internal label, only the outcome copy.

---

## GoHighLevel setup

1. **Create the custom fields** below (Settings → Custom Fields → Contact). Put them in one folder, e.g. "Private hire enquiry".
2. **Automation → Workflows → Create workflow → Trigger: Inbound Webhook.** Copy the URL.
3. Put it in `GHL_WEBHOOK_URL` (Vercel env vars, **Production** only). It is never sent to the browser.
4. Send one test enquiry, then in the trigger click **Fetch sample requests** to load the keys.
5. Add **Create/Update Contact**: map `first_name`, `last_name`, `email`, `phone`, then each custom field to its key from the table.
6. Branch on `lead_outcome` (If/Else) to tag, assign, notify or start nurture per outcome.

### Custom fields (The Nook)

Dropdown values must match exactly, including spaces and the plain hyphen. Copy them from here. The funnel sends these exact strings, built from `src/clients/the-nook/config.ts`; if an answer's wording changes there, add the new option in GHL too.

| GHL field | Type | Webhook key | Values the funnel sends |
| --- | --- | --- | --- |
| Event Type | Dropdown (single) | `event_type` | `Wedding`<br>`Corporate event`<br>`Birthday or celebration`<br>`Private dining`<br>`Christmas party`<br>`Something else` |
| Guest Count | Dropdown (single) | `guest_count` | `Up to 10 guests`<br>`11 - 40 guests`<br>`41 - 80 guests`<br>`81 - 116 guests`<br>`117 - 150 guests`<br>`More than 150 guests` |
| Event Timeframe | Single line | `event_timeframe` | December 2026, January 2027, February - March 2027, April - June 2027, July - September 2027, October 2027 onwards, Not sure yet, or the month of their date (e.g. March 2027). Text, not a dropdown: the options move forward every month |
| Event Date | Date picker | `event_date` | `2027-03-17`, or blank when they chose a month |
| Budget | Dropdown (single) | `budget` | `Under £1,000`<br>`£1,000 - £3,000`<br>`£3,000 - £6,000`<br>`£6,000 - £12,000`<br>`£12,000+` |
| Callback Date | Date picker | `callback_date` | `2026-12-04`, or blank for "any day" (Monday to Friday only) |
| Callback Time | Dropdown (single) | `callback_time` | `Morning (9am - 12pm)`<br>`Lunchtime (12pm - 2pm)`<br>`Afternoon (2pm - 5pm)`<br>`Any time` |
| Lead Outcome | Dropdown (single) | `lead_outcome_label` | `Qualified`<br>`Needs review`<br>`Not suitable` |
| Lead Outcome Reasons | Single line | `lead_outcome_reasons` | why it isn't a clean qualified lead, e.g. `guests_above_capacity, short_notice` |
| Enquiry Summary | Multi line | `summary` | one line with every answer, for notes and notifications |
| UTM Source, UTM Medium, UTM Campaign, UTM Content, UTM Term | Single line | `utm_source` … `utm_term` | from the ad link |
| Facebook Click ID | Single line | `fbclid` | needed later for offline conversions to Meta |
| Google Click ID | Single line | `gclid` | for Google Ads offline conversions |
| Landing Page | Single line | `page_url` | |
| Enquiry ID | Single line | `submission_id` | UUID, to find a submission in the logs |

"Under £1,000" and "Not suitable" rarely arrive: the funnel's hard stop ends those enquiries before anything is sent. Keep the options so a value always matches. For the pipeline, map `budget_min` to the opportunity's value rather than a contact field.

### Payload (flat JSON)

| Key | Example |
| --- | --- |
| `first_name`, `last_name`, `full_name` | Sarah, Jones, Sarah Jones |
| `email`, `phone` | sarah@…, `+447700900123` (always E.164) |
| `event_type`, `event_type_id` | Wedding reception, `wedding` |
| `guest_count`, `guest_count_min`, `guest_count_max` | 51 - 80 guests, 51, 80 (`max` is null for the top band) |
| `event_date` | `2027-06-12` (blank if a month was chosen) |
| `event_timeframe`, `event_timeframe_id` | June 2027 / January 2027, `exact` / `jan-2027` |
| `budget`, `budget_min`, `budget_max` | £3,000 - £6,000, 3000, 5999 |
| `callback_day`, `callback_date`, `callback_time`, `callback_time_id` | Tuesday 8 December 2026, `2026-12-08`, Evening (5pm - 8pm), `evening` |
| `lead_outcome`, `lead_outcome_label`, `lead_outcome_reasons` | `qualified`, Qualified, `budget_borderline` |
| `tags` | `private-hire-funnel, lead-qualified, event-wedding` |
| `summary` | One line for notes/notifications |
| `venue`, `client_id`, `source`, `page_url` | |
| `utm_*`, `gclid`, `gbraid`, `wbraid`, `fbclid`, `msclkid`, `referrer` | first-touch attribution for the session |
| `submission_id`, `submitted_at` | UUID, ISO timestamp |

Keep keys stable once a workflow is mapped.

### Website enquiry forms relay (`/api/contact`)

The venue's own Shopify site (thenookcheltenham.co.uk) has two contact forms. Both keep emailing the venue as before, and both are copied into GHL through this relay:

| Form | Pages | GHL workflow | Vercel setting | Source / tag |
| --- | --- | --- | --- | --- |
| General | `/pages/contact-us`, and any page not listed below | ClickBright – Website General Contact (stage General Enquiry) | `GHL_CONTACT_WEBHOOK_URL` | `General` / `website-general` |
| Private hire | the pages in `venue.websiteHirePages` | ClickBright – Website Private Hire (stage New Enquiry) | `GHL_WEBSITE_HIRE_WEBHOOK_URL` | `Website Private Hire` / `website-private-hire` |

A small script beside each form waits until Shopify has accepted the message (hCaptcha passed, the page reloads with `?contact_posted=true`), then posts it to `https://www.hirethenookcheltenham.co.uk/api/contact`. The page address decides which webhook gets it, and the webhook URLs never appear in the Shopify page source.

- **Shopify code:** `shopify/contact-form-to-ghl.html` (contact-us, theme section `nook-contact.liquid`) and `shopify/enquiry-forms-to-ghl.html` (the shared section `section--contact-form.liquid`, which also adds the private hire questions).
- **Private hire questions:** event type, guests, event date and budget. The dropdown options must match the GHL custom field options exactly, plain hyphens included.
- **Adding a hire page:** add its path to `venue.websiteHirePages` and to the page list at the top of the Shopify section, or its enquiries arrive as general ones.
- Only accepts posts from the venue website (apex and www, from `venue.websiteUrl`; add more in `CONTACT_FORM_ORIGINS`). Up to 5 messages per IP every 10 minutes, 16 KB max; the same email + message is forwarded once per 10 minutes.
- If `GHL_WEBSITE_HIRE_WEBHOOK_URL` is missing, private hire enquiries go to the general webhook instead of being lost. If neither is set, the relay returns 503 `not_configured`.
- To undo on Shopify: delete the added blocks. Nothing else on the site changes.

---

## Tracking

Nothing personal ever goes into the dataLayer, the pixel or a URL: only option ids, step names and outcomes. Tracking scripts load only on production builds; set `DISABLE_TRACKING=1` on Vercel Preview. `NEXT_PUBLIC_TRACKING_DEBUG=1` logs every event to the console.

### dataLayer events

| Event | When | Params |
| --- | --- | --- |
| `funnel_view` | Funnel loads | `venue`, `resumed_at_step` |
| `funnel_step_complete` | Each step finished | `step_id`, `step_number`, `answer` (option id) |
| `funnel_submit_error` | Send failed | `error_type` |
| `funnel_exit` | Answers ruled the enquiry out (`funnel.exit`) | `step_id`, `answer`, `reasons` |
| `exit_action` | Button on the exit screen | `action` |
| `funnel_complete` | Thank-you page, every outcome | `lead_outcome`, `event_type`, `guest_band`, `budget_band`, `timeframe`, `event_id` |
| `generate_lead` | Thank-you page, conversion outcomes only | same + `currency` |
| `click_to_call` | Any phone link | `location` |
| `cta_click` | A "Check availability" button below the funnel | `location` (`sticky_bar`, `how_it_works`, `footer_cta`) |
| `packages_tab` | A package menu tab | `tab` |

Conversion events fire once per enquiry: refreshing or revisiting `/thank-you` doesn't re-fire them.

### Meta

- **Pixel:** set `tracking.metaPixelId` only if the pixel isn't already in GTM, otherwise events double-count. The funnel fires `PageView`, a custom `FunnelStart`, and `Lead` (conversion outcomes only), and only through its own pixel: `metaEvent()` does nothing unless that pixel loaded (`window.__phfOwnPixel`). With the pixel in GTM (The Nook), the site never calls `fbq` itself, so GTM's Lead tag on `generate_lead` is the only browser Lead.
- **Conversions API:** set `META_CAPI_ACCESS_TOKEN` (and `META_PIXEL_ID` if the pixel id isn't in the config). The API route sends a server-side `Lead` after the response, using the same `event_id` as the browser so Meta counts it once. Email, phone and name are SHA-256 hashed on the server before sending. Turn that off with `tracking.capiSendHashedContact: false` if the venue's privacy policy doesn't cover it.
- If the pixel runs in GTM, add `{{DLV - event_id}}` as the **Event ID** on the GTM Lead tag (triggered by `generate_lead`) so dedup still works.
- Use `META_CAPI_TEST_EVENT_CODE` to watch events arrive in Events Manager → Test events, then remove it.

### GTM / server-side GTM

**The Nook:** GTM (GTM-MF9PFCPK, through Stape at `sst.hirethenookcheltenham.co.uk`) is ClickBright's pasted code in `src/app/tracking-code.ts`, kept exactly as supplied and never edited by hand. `src/app/layout.tsx` renders it on production builds: the head code at the top of `<head>`, the noscript after `<body>`. Leave `tracking.gtmId` and `tracking.metaPixelId` empty, or things load twice. To change containers, replace both snippets in that file. A one-line `gtag('set', {server_container_url})` runs in its own script just before the head code, so GA4 reaches Stape even if the GA4 property's Google tag is linked to a GTM-… ID (as Rhum Tavern's was). Stape's first-party cookies need the funnel served on `hirethenookcheltenham.co.uk`. Tracking isn't done until the live site shows GA4 hits going to `sst.hirethenookcheltenham.co.uk`, not `*.google-analytics.com`, and the `FPID` and `FPLC` cookies appear.

Set `tracking.gtmId`. For a first-party or server-side container that serves `gtm.js`, set `tracking.gtmOrigin` (e.g. `https://sst.example.co.uk`). `tracking.consentDefault` sends a Consent Mode v2 default before GTM loads; leave it out if a CMP inside GTM handles consent.

---

## Privacy notice

If a venue has no privacy policy, leave `venue.privacyPolicyUrl` out and the funnel links to a built-in `/privacy` page generated from the config (who you are, what's collected, who it's shared with, rights, ICO for UK venues). It adapts to the tracking settings. **Have the venue review it** before going live; it's a plain-English starting point, not legal advice.

## Security and reliability

- Webhook URL and tokens live only in server env vars (`server-only` modules); verified absent from the built page.
- Strict server validation (zod) built from the config, so only real option ids are accepted. Dates and callback days are checked in the venue's timezone.
- Same-origin check (`ALLOWED_ORIGINS` adds more), JSON only, 16 KB body cap.
- Bots: hidden honeypot field + minimum completion time. Both get a fake success and are never forwarded.
- Duplicates: per-run `submissionId` (double clicks, retries, refreshes) plus a 30-minute fingerprint of email + phone + event + date (second tab, going back and resending). Repeats get the original response and aren't re-sent.
- Rate limit: 5 submissions per IP per 10 minutes.
- GHL delivery: 8 s timeout, up to 3 attempts with backoff on network errors, 408/425/429 and 5xx. If all fail, the visitor sees a retry message with the phone number, and the same submission can be retried safely.
- Logs are JSON lines with submission id, outcome and status, never personal data.
- Security headers: nosniff, referrer policy, permissions policy, HSTS, `frame-ancestors` (set `ALLOWED_FRAME_ANCESTORS` to embed in an iframe).

**Note:** with no database, the rate limit and duplicate memory live per server instance. Vercel reuses instances (Fluid compute) so this catches real-world repeats, but for a hard limit across all instances add a Vercel Firewall rule: **Firewall → Rate limiting → path `/api/lead`, 10 requests / 10 min / IP**.

---

## Deploying to Vercel

1. Push this folder to a Git repo and import it in Vercel (framework: Next.js, defaults are fine).
2. Environment variables:

| Variable | Production | Preview |
| --- | --- | --- |
| `CLIENT_ID` | `the-nook` | `the-nook` |
| `GHL_WEBHOOK_URL` | client's live webhook | a test workflow's webhook, or leave unset |
| `DISABLE_TRACKING` | (unset) | `1` |
| `META_CAPI_ACCESS_TOKEN` | token | (unset) |
| `SITE_URL` | the funnel's domain | (unset) |

3. Add a custom domain (e.g. a `hire.` subdomain of thenookcheltenham.co.uk) and point the ad campaigns at it.
4. Submit one real test enquiry and check it arrives in the GHL workflow's execution log.

---

## Project map

```
src/clients/<id>/config.ts     ← everything a venue edits
src/clients/index.ts           ← registry + build-time config checks
src/config/types.ts            ← config schema (documented)
src/app/page.tsx               ← funnel
src/app/thank-you/page.tsx     ← confirmation page
src/app/api/lead/route.ts      ← validation → scoring → GHL → CAPI
src/components/funnel/         ← funnel UI (steps, cards, side photo panel)
src/lib/qualification.ts       ← scoring rules
src/lib/server/                ← schema, guards, GHL, payload, Meta CAPI (server-only)
scripts/mock-webhook.mjs       ← local GHL stand-in
scripts/api-test.sh            ← API test suite
```
