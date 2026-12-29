/**
 * Shape of a client (venue) config file.
 *
 * Everything a venue might want to change lives in `src/clients/<client-id>/config.ts`.
 * Nothing in here is secret: the GHL webhook URL and API tokens live in environment
 * variables only (see `.env.example`).
 */

export type LeadOutcome = "qualified" | "needs_review" | "not_suitable";

export type FunnelStepId = "event" | "guests" | "date" | "budget" | "callback" | "contact";

/**
 * Serif display faces, plus Bricolage (a heavy, slightly condensed grotesque for
 * nightlife venues) and Alegreya (a sturdy old-style serif with a calligraphic
 * hand, for old-world venues). EB Garamond is a book Garamond with sturdier
 * strokes than Cormorant, for venues whose print uses Garamond.
 */
export type DisplayFont =
  | "newsreader"
  | "cormorant"
  | "playfair"
  | "fraunces"
  | "bricolage"
  | "alegreya"
  | "eb-garamond";
export type BodyFont =
  | "hanken"
  | "manrope"
  | "inter"
  | "dm-sans"
  | "bricolage"
  | "alegreya-sans"
  | "instrument-sans";

export interface ImageAsset {
  /** Absolute URL, or a path under /public (e.g. "/clients/acme/hero.jpg"). */
  src: string;
  alt: string;
  /** CSS object-position for crops, e.g. "80% 40%". Defaults to the centre. */
  position?: string;
}

/** One line of the statement-style panel, e.g. { label: "Venue hire", value: "£0" }. */
export interface KeyFact {
  label: string;
  value: string;
  /** Set the value in the accent colour and show this line on phones too. */
  highlight?: boolean;
}

export interface EventTypeOption {
  /** Stable id sent to GHL. Lowercase, no spaces. Don't change once live. */
  id: string;
  label: string;
  /** Short line shown under the label. */
  description?: string;
  /** Photo card. Leave out for a compact text option (e.g. "Something else"). */
  image?: ImageAsset;
  /** Optional per-event thresholds that override the venue defaults. */
  minGuests?: number;
  maxGuests?: number;
  minBudget?: number;
}

/** A bucket the guest picks, e.g. "60 – 100 guests". `max: null` = open ended. */
export interface RangeOption {
  id: string;
  label: string;
  description?: string;
  min: number;
  max: number | null;
}

export interface TimeframeOption {
  id: string;
  label: string;
  description?: string;
  /**
   * What the CRM stores, when the label is relative to today: "December 2026"
   * for "This December". A contact record is read months later, so it needs
   * the absolute month. Defaults to `label`.
   */
  crmLabel?: string;
  /** Force an outcome for this answer, e.g. "just browsing" → needs_review. */
  outcome?: LeadOutcome;
}

export interface CallbackSlot {
  id: string;
  label: string;
  /** e.g. "9am – 12pm" */
  description: string;
  /** Hour the slot ends (venue time, 0 – 23). Once it has passed, the slot isn't offered for today. */
  until?: number;
}

export interface OutcomeCopy {
  /** `{firstName}` is replaced with the guest's first name. */
  headline: string;
  body: string;
}

export interface QualificationRules {
  /** Smallest party the venue wants to host. */
  minGuests: number;
  /** Venue capacity. */
  maxGuests: number;
  /** Lowest total spend (venue currency) the venue wants to take. */
  minBudget: number;
  /** Outcome when the whole guest range is below `minGuests`. */
  belowMinGuests: LeadOutcome;
  /** Outcome when the whole guest range is above `maxGuests`. */
  aboveMaxGuests: LeadOutcome;
  /** Outcome when the whole budget range is below `minBudget`. */
  belowMinBudget: LeadOutcome;
  /**
   * Outcome when a range straddles a threshold (e.g. "£2k – £5k" with a £3k
   * minimum). Usually `needs_review`.
   */
  borderline: LeadOutcome;
  /** Exact dates closer than this many days are treated as short notice. */
  minLeadDays: number;
  shortNotice: LeadOutcome;
}

export type InfoIcon =
  | "users"
  | "car"
  | "leaf"
  | "music"
  | "utensils"
  | "wallet"
  | "pin"
  | "sparkle"
  | "calendar"
  | "clock"
  | "phone"
  | "anchor"
  | "star"
  | "glass"
  | "flame";

/**
 * Screen shown instead of the next question when the answers so far already
 * score `not_suitable` (e.g. a budget under the venue's lowest minimum spend).
 * The visitor can change their answer or take one of the alternatives; no
 * contact details are collected, so nothing reaches the CRM.
 */
export interface FunnelExit {
  headline: string;
  body: string;
  /** Alternatives that suit a smaller budget, e.g. table bookings. First one is the main button. */
  actions: { label: string; href: string }[];
}

/** A bookable room or hire option, shown as a framed card with its prices. */
export interface SpaceOption {
  name: string;
  /** e.g. "Up to 50 guests" */
  capacity: string;
  description: string;
  image: ImageAsset;
  /** Short inclusions, e.g. "Private bar". */
  /** Short extras shown under the description. Optional. */
  features?: string[];
  /** Heading over the prices. Defaults to "Minimum spend". */
  pricesLabel?: string;
  /** e.g. { when: "Thu – Sat", price: "£2,000", per: "or £40 a head" }. Leave out when prices aren't public. */
  prices?: { when: string; price: string; per?: string }[];
  /** One line shown instead of (or under) the prices, e.g. "Lowest Monday to Wednesday". */
  priceNote?: string;
}

/** One package card, e.g. "Premium, £60 a head" with what's in it. */
export interface PackageOption {
  name: string;
  price: string;
  /** e.g. "per guest" */
  unit?: string;
  /** What's included, one short line each. */
  lines: string[];
}

/** A price-list row, e.g. "Resident DJ (4 hours) … £300". */
export interface PriceRow {
  name: string;
  detail?: string;
  price: string;
}

/**
 * Short venue information shown below the funnel. Every block is optional and
 * only renders when present. Keep it brief: the funnel is the main event.
 */
export interface LandingContent {
  /** Band of 3 – 4 short facts right under the funnel. */
  badges?: { icon: InfoIcon; label: string }[];
  about?: {
    eyebrow?: string;
    title: string;
    body: string;
    image: ImageAsset;
    features: { icon: InfoIcon; title: string; text: string }[];
  };
  /** Rooms / hire options with prices, as framed cards. */
  spaces?: { title: string; intro?: string; note?: string; items: SpaceOption[] };
  /** Food and drink packages, grouped into tabs. */
  packages?: {
    title: string;
    intro?: string;
    note?: string;
    /** "paper" prints the menus on the light `theme.colors.paper` palette. */
    tone?: "paper";
    groups: { id: string; label: string; intro?: string; items: PackageOption[] }[];
  };
  /** Entertainment and add-ons as price lists. */
  extras?: { title: string; intro?: string; note?: string; groups: { title: string; rows: PriceRow[] }[] };
  /** Big numbers that prove popularity, e.g. { value: "4.8", label: "Google rating" }. */
  stats?: { value: string; label: string }[];
  howItWorks?: { title: string; steps: { title: string; text: string }[] };
  /** Short quotes from past hosts. `note` is one line of wider proof, e.g. brands that have hosted. */
  reviews?: { title: string; items: { quote: string; source: string }[]; note?: string };
  gallery?: { title: string; images: ImageAsset[] };
  faqs?: { title: string; items: { question: string; answer: string }[] };
  visit?: { title: string; text: string; mapUrl?: string };
}

export interface ClientConfig {
  /** Must match the folder name and the CLIENT_ID env var. */
  id: string;

  venue: {
    name: string;
    /** Short location line, e.g. "Pontlliw, Swansea". */
    location: string;
    /** IANA timezone used for callback days, e.g. "Europe/London". */
    timezone: string;
    /** ISO 4217, used for Meta CAPI. */
    currency: string;
    /** ISO 3166-1 alpha-2, e.g. "GB". */
    countryCode: string;
    /** Dialling code without "+", used to normalise local numbers, e.g. "44". */
    phoneCountryCode: string;
    /** Main website, used for "Back to website" links. */
    websiteUrl: string;
    /**
     * Pages on the venue's website whose contact form is about private hire, as
     * paths. /api/contact sends those messages to the website private hire
     * workflow in GHL; every other page counts as a general enquiry.
     */
    websiteHirePages?: string[];
    /** The venue's own privacy policy. Leave out to use the built-in /privacy page. */
    privacyPolicyUrl?: string;
    /** Legal name of the business, shown on the built-in privacy page. Defaults to `name`. */
    legalName?: string;
  };

  contact: {
    /** Display format, e.g. "01792 981444". */
    phone: string;
    /** E.164 for tel: links, e.g. "+441792981444". */
    phoneHref: string;
    /**
     * Hide the call buttons and the number everywhere before an enquiry is
     * sent, so visitors enquire through the funnel. The number stays on the
     * thank-you page, in the "couldn't send" error and on the privacy page.
     */
    hidePhone?: boolean;
    email: string;
    address?: string;
    instagramUrl?: string;
    facebookUrl?: string;
  };

  branding: {
    /** Logo for dark backgrounds (over photography). */
    logoLight: ImageAsset & { width: number; height: number };
    /** Logo for light backgrounds. */
    logoDark: ImageAsset & { width: number; height: number };
    favicon?: string;
    heroImage: ImageAsset;
    /**
     * Wide photo shown above the headline on phones, cropped to a 2:1 strip
     * (use `position` to choose the band). Leave out for a text-only hero.
     */
    mobileHeroImage?: ImageAsset;
    /** Small pill above the headline, e.g. "Now taking 2026 & 2027 enquiries". */
    eyebrow?: string;
    /** Headline. Wrap words in *asterisks* to render them in the accent italic. */
    headline: string;
    subheadline: string;
    /** Short trust points shown beside the funnel (3 – 4 work best). */
    trustPoints: string[];
    /**
     * Statement-style facts shown in the desktop panel instead of the arched
     * photo and trust points (lines marked `highlight` also show on phones).
     * Use it when the venue's photos are too small for the big arch.
     */
    keyFacts?: KeyFact[];
    /**
     * Dark atmospheric photo behind the desktop panel (used with `keyFacts`).
     * Leave out to show the photo of the occasion the visitor picks instead
     * (needs photos at least ~1600px wide).
     */
    panelImage?: ImageAsset;
    /** Small icon used for bullets and the eyebrow. Defaults to "leaf". */
    mark?: InfoIcon;
    /** Small reassurance line under the funnel. */
    reassurance: string;
    /**
     * What the funnel gets the visitor, shown above the first question and on
     * the buttons that lead back to it, e.g. "Get your private events brochure".
     */
    ctaTitle?: string;
    /** One or two sentences under `ctaTitle` on the first question (desktop only). */
    ctaText?: string;
    /**
     * One short line under the headline in the phone photo band, in place of
     * the subheadline, `ctaTitle` and `ctaText`, so question 1 starts high up
     * the screen, e.g. "Get our private events brochure in under a minute."
     */
    heroOffer?: string;
    /** Short label for buttons that lead back to the funnel. Defaults to "Check availability". */
    ctaButton?: string;
  };

  theme: {
    colors: {
      /** Deep brand colour: photo overlays, headings, dark buttons. */
      brand: string;
      /** Text colour on top of `brand`. */
      brandContrast: string;
      /** Precious accent, used sparingly: progress, keylines, small marks. */
      accent: string;
      /** Quiet tint for selected options and highlights (sage for the Garden Suite). */
      accentSoft: string;
      /** Text colour on top of `accent`. */
      accentContrast: string;
      /** Page background. */
      background: string;
      /** Card / tile background. */
      surface: string;
      text: string;
      mutedText: string;
      border: string;
      /** Background of the side panel and footer bands. Defaults to `brand`. */
      panel?: string;
      /** Text on `panel`. Defaults to `brandContrast`. */
      panelContrast?: string;
      /** Icons and links on `panel`. Defaults to `accentSoft`. */
      panelAccent?: string;
      /** Error text. Defaults to a dark red that suits light backgrounds. */
      danger?: string;
      /**
       * Buttons, selected answers and progress: the one colour that means
       * "tap here". Defaults to `brand`. Give it a colour nothing else uses so
       * the next step always stands out.
       */
      action?: string;
      /** Text on `action`. Defaults to `brandContrast`. */
      actionContrast?: string;
      /**
       * Light "printed menu" palette for sections marked `tone: "paper"` on a
       * dark page. Leave out to keep every section on the page background.
       */
      paper?: { background: string; surface: string; ink: string; text: string; muted: string; border: string; accent: string };
    };
    fonts: { display: DisplayFont; body: BodyFont };
    /** "dark" for a dark page background: native controls follow. Defaults to "light". */
    mode?: "light" | "dark";
    /** Frame for photos below the funnel: the arched window, or a plain rounded frame. */
    frame?: "arch" | "rounded";
  };

  funnel: {
    eventTypes: EventTypeOption[];
    /**
     * "cards": big photo cards, two per row (needs photos at least ~800px wide).
     * "rows": one option per row with a small thumbnail, for small photos.
     * "tiles": three small photo tiles per row with the label underneath, so
     * every occasion fits on a phone screen (every option needs a photo).
     * Defaults to "cards".
     */
    eventLayout?: "cards" | "rows" | "tiles";
    guestRanges: RangeOption[];
    timeframes: TimeframeOption[];
    /** Show an "I have a date" option that reveals a date picker. */
    allowExactDate: boolean;
    budgetRanges: RangeOption[];
    callback: {
      /** Days the team makes calls. 0 = Sunday … 6 = Saturday. */
      weekdays: number[];
      /** How many upcoming call days to offer. */
      daysToShow: number;
      slots: CallbackSlot[];
      /**
       * Drop the callback step: the contact step offers the time slots as an
       * optional preference instead, and the day is sent as "any".
       */
      optional?: boolean;
    };
    qualification: QualificationRules;
    /**
     * Stop the funnel as soon as the answers score `not_suitable` and show this
     * screen instead. Leave out to let every enquiry through to the contact step.
     */
    exit?: FunnelExit;
    outcomes: Record<LeadOutcome, OutcomeCopy>;
    /** Optional overrides for each question's title and subtitle. */
    stepCopy?: Partial<Record<FunnelStepId, { title: string; subtitle: string }>>;
    /** Label of the final submit button. Defaults to "Check availability". */
    submitLabel?: string;
    /** A line on the thank-you page under the outcome copy, e.g. where the brochure went. */
    thankYouNote?: string;
  };

  tracking: {
    /** e.g. "GTM-XXXXXXX". Leave empty to skip GTM. */
    gtmId?: string;
    /**
     * First-party / server-side GTM origin, e.g. "https://sst.example.com".
     * Defaults to https://www.googletagmanager.com.
     */
    gtmOrigin?: string;
    /**
     * Only set this if the pixel is NOT already loaded through GTM, otherwise
     * every event is counted twice.
     */
    metaPixelId?: string;
    /** Consent Mode v2 default sent before GTM loads. Omit to leave it to your CMP. */
    consentDefault?: "granted" | "denied";
    /** Which outcomes count as a conversion (Meta `Lead`, GTM `generate_lead`). */
    conversionOutcomes: LeadOutcome[];
    /**
     * Send SHA-256 hashed email / phone / name to the Meta Conversions API to
     * improve match rates. Raw values never leave the server. Set false if the
     * venue's privacy policy doesn't cover it.
     */
    capiSendHashedContact: boolean;
  };

  /** Venue information shown below the funnel. */
  landing?: LandingContent;

  seo: {
    title: string;
    description: string;
    /** Paid-traffic landing pages are usually kept out of search results. */
    noindex: boolean;
  };
}
