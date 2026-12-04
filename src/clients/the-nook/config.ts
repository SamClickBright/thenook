import type { ClientConfig, ImageAsset } from "@/config/types";

/**
 * The Nook On Five, The Quadrangle, Imperial Square, Cheltenham GL50 1PZ.
 * Cheltenham's only rooftop restaurant, on the fifth floor, with John
 * Burton-Race as executive chef.
 *
 * Edit this file to change copy, images, colours, thresholds and contact
 * details. Secrets (GHL webhook URL, Meta CAPI token) go in env vars, never here.
 *
 * Sources: the 2026 Corporate events pack ("Daisy version of 2026 Nook Events
 * Pack", sent by Ed on 3 Dec 2026) for capacities, hire fees, menus, extras,
 * AV and booking terms; thenookcheltenham.co.uk; the calls with Ed Surman
 * (3 Sep, 6 Nov and 9 Nov 2026). The guest quotes are from the 2025 pack.
 *
 * What the calls set:
 * - Private hire is the priority (85% of the budget), aimed at weekdays so it
 *   doesn't push out Friday and Saturday restaurant trade. Hence the copy that
 *   points to Monday to Wednesday.
 * - Weddings (including midweek register-office weddings), corporate events
 *   and conferences are the high-ticket bookings. Average private-hire food
 *   and drink is about £5,800 ex VAT.
 * - Keep it premium: no discount language. Cheltenham is a town, never "city".
 * - A salesperson follows up by phone during office hours; Calendly-style
 *   self-booking didn't work for them, so the funnel books a callback.
 *
 * TO CONFIRM WITH THE CLIENT (assumptions until then):
 * - The 2026 pack is the Corporate pack. Its Private Hire and Weddings packs
 *   weren't supplied, so wedding copy stays general (no wedding prices).
 * - Delegate packages: the pack lists Day "from £45pp" and Half Day "from
 *   £65pp", which looks swapped, so the page only says "from £45".
 * - The one hard stop: budgets under £1,000 see the exit screen instead of the
 *   form. The 2026 hire fees start at £75 (a weekday breakfast), so small
 *   breakfast meetings are turned away by this; confirm that's wanted.
 * - Callback days and times: Monday to Friday, 9am to 5pm (the salesperson
 *   works office hours).
 * - Photos come from the 2026 pack (originals pulled out of the PDF), the
 *   2025 pack and the website.
 * - Timeframe labels name months: roll them forward each month.
 * - Guest quotes are from the 2025 pack's "Comments & Reviews" page. Check
 *   the venue is happy to show them here.
 */

const IMG = "/clients/the-nook";

const PHOTO = {
  rooftop: {
    src: `${IMG}/rooftop.jpg`,
    alt: "The rooftop terrace looking out over Cheltenham’s rooftops to the hills",
    position: "50% 42%",
  },
  weddingCouple: {
    src: `${IMG}/wedding-couple.jpg`,
    alt: "A bride and groom on a teal velvet sofa inside The Nook",
    position: "50% 28%",
  },
  weddingGardens: {
    src: `${IMG}/wedding-gardens.jpg`,
    alt: "A newly married couple waving up at The Quadrangle from Imperial Gardens",
    position: "50% 60%",
  },
  danceFloor: {
    src: `${IMG}/dance-floor.jpg`,
    alt: "A guest dancing at an evening party",
    position: "50% 30%",
  },
  // 2026 events pack, Conferencing page.
  conference: {
    src: `${IMG}/conference-lunch.jpg`,
    alt: "A full lunch event in the restaurant, with the floor-to-ceiling windows behind",
    position: "50% 55%",
  },
  // 2026 events pack, Contents page.
  privateDining: {
    src: `${IMG}/private-dining-booth.jpg`,
    alt: "The Private Dining Room: a round table, teal velvet chairs and a chandelier",
    position: "50% 62%",
  },
  // 2026 events pack, "In Good Company" page.
  starryBar: {
    src: `${IMG}/bar-starry-ceiling.jpg`,
    alt: "The bar under the starlit ceiling, with chandeliers and teal velvet chairs",
  },
  // 2026 events pack, Banquets page.
  banquetTable: {
    src: `${IMG}/banquet-long-table.jpg`,
    alt: "One long banquet table laid with white linen and green velvet chairs",
  },
  banquetEvening: {
    src: `${IMG}/banquet-evening.jpg`,
    alt: "The restaurant laid for an evening banquet under the chandeliers",
  },
  diningEvening: {
    src: `${IMG}/dining-room-evening.jpg`,
    alt: "The restaurant in the evening: velvet chairs, chandeliers and tall windows",
  },
  diningPiano: {
    src: `${IMG}/dining-room-piano.jpg`,
    alt: "A full restaurant at lunch with the pianist playing in the foreground",
  },
  chef: {
    src: `${IMG}/chef-john-burton-race.jpg`,
    alt: "John Burton-Race in his chef’s whites in the restaurant",
    position: "50% 22%",
  },
} satisfies Record<string, ImageAsset>;

const SITE = "https://thenookcheltenham.co.uk";

const config: ClientConfig = {
  id: "the-nook",

  venue: {
    name: "The Nook On Five",
    location: "Imperial Square, Cheltenham",
    timezone: "Europe/London",
    currency: "GBP",
    countryCode: "GB",
    phoneCountryCode: "44",
    websiteUrl: SITE,
  },

  contact: {
    phone: "01242 650948",
    phoneHref: "+441242650948",
    email: "bookings@thenookcheltenham.co.uk",
    address: "The Quadrangle, Imperial Square, Cheltenham GL50 1PZ",
    instagramUrl: "https://www.instagram.com/thenookcheltenham/",
    facebookUrl: "https://www.facebook.com/thenookonfive",
  },

  branding: {
    // The square NO/OK mark, recoloured from the site's black logo.
    logoLight: { src: `${IMG}/logo-white.png`, alt: "The Nook, Cheltenham", width: 120, height: 120 },
    logoDark: { src: `${IMG}/logo-green.png`, alt: "The Nook, Cheltenham", width: 120, height: 120 },
    favicon: `${IMG}/logo-green.png`,
    heroImage: PHOTO.rooftop,
    mobileHeroImage: PHOTO.rooftop,
    eyebrow: "Now booking for 2027",
    headline: "Hire Cheltenham’s only rooftop restaurant",
    subheadline:
      "Weddings, work events, birthdays and private dinners for up to 150 guests, five floors above Imperial Square, with menus by John Burton-Race.",
    trustPoints: ["Up to 116 seated", "Menus by John Burton-Race", "Five floors above Imperial Square"],
    keyFacts: [
      { label: "Seated dinner", value: "Up to 116" },
      { label: "Drinks and canapés", value: "Up to 150" },
      { label: "Private Dining Room", value: "Up to 10" },
    ],
    mark: "glass",
    reassurance: "Six quick questions, about a minute. No obligation to book.",
  },

  theme: {
    colors: {
      // Taken from the brand itself. Headings in the sage-forest green of the
      // 2026 events pack's titles (#486854); the cream page (#FBF8F3) and the
      // bottle green (#2A3F32) of thenookcheltenham.co.uk, where that green is
      // the footer. White cards on cream, like the pack's menu cards. The
      // bottle green is kept for the next thing to tap.
      brand: "#486854",
      brandContrast: "#FFFFFF",
      accent: "#5E7D67",
      accentSoft: "#E1E9E0",
      accentContrast: "#FFFFFF",
      background: "#FBF8F3",
      surface: "#FFFFFF",
      text: "#1F2522",
      mutedText: "#4A5550",
      border: "#DAD5CA",
      panel: "#2A3F32",
      panelContrast: "#FBF8F3",
      panelAccent: "#B9C8BB",
      danger: "#A63A14",
      action: "#2A3F32",
      actionContrast: "#FFFFFF",
      // The sage pages of the events pack, for the menus.
      paper: {
        background: "#DCE5D9",
        surface: "#F4F7F2",
        ink: "#16302A",
        text: "#1F2A25",
        muted: "#3F5048",
        border: "#A9BDAC",
        accent: "#4E6E58",
      },
    },
    // Cormorant Garamond is the face of the 2026 events pack and of the
    // website's headings; Instrument Sans is the body font set in the
    // website's Shopify theme.
    fonts: { display: "cormorant", body: "instrument-sans" },
    mode: "light",
    frame: "rounded",
  },

  funnel: {
    eventLayout: "cards",
    eventTypes: [
      {
        id: "wedding",
        label: "Wedding",
        description: "Wedding breakfasts and receptions, midweek too",
        image: PHOTO.weddingCouple,
      },
      {
        id: "corporate",
        label: "Corporate event",
        description: "Conferences, breakfast meetings, client dinners and launches",
        image: PHOTO.conference,
      },
      {
        id: "celebration",
        label: "Birthday or celebration",
        description: "Milestone birthdays, anniversaries and parties",
        image: PHOTO.danceFloor,
      },
      {
        id: "private-dining",
        label: "Private dining",
        description: "Dinners and meetings for up to 10 in our Private Dining Room",
        image: PHOTO.privateDining,
      },
      {
        id: "christmas",
        label: "Christmas party",
        description: "Festive parties for teams, clients, family and friends",
      },
      {
        id: "other",
        label: "Something else",
        description: "Filming, launches, charity dinners and more",
      },
    ],

    // Descriptions point to the space that fits (2026 pack: 116 seated,
    // 80 with a dance floor, 150 standing; Private Dining Room up to 10;
    // the Afternoon Tea Lounge sectioned off for up to 40).
    guestRanges: [
      { id: "up-to-10", label: "Up to 10", description: "Our Private Dining Room", min: 1, max: 10 },
      { id: "11-40", label: "11 – 40", description: "A private section of the restaurant", min: 11, max: 40 },
      { id: "41-80", label: "41 – 80", description: "The whole venue, with room for a dance floor", min: 41, max: 80 },
      { id: "81-116", label: "81 – 116", description: "The whole venue for a seated dinner", min: 81, max: 116 },
      { id: "117-150", label: "117 – 150", description: "A standing reception with canapés", min: 117, max: 150 },
      { id: "150-plus", label: "More than 150", description: "Let’s talk it through", min: 151, max: null },
    ],

    // Month names go stale: roll these forward each month and keep ids stable.
    timeframes: [
      { id: "dec-2026", label: "This December", crmLabel: "December 2026" },
      { id: "jan-2027", label: "January 2027" },
      { id: "feb-mar-2027", label: "February or March", crmLabel: "February - March 2027" },
      { id: "apr-jun-2027", label: "April to June", crmLabel: "April - June 2027" },
      { id: "jul-sep-2027", label: "July to September", crmLabel: "July - September 2027" },
      { id: "later", label: "Later in 2027 or beyond", crmLabel: "October 2027 onwards" },
      { id: "unsure", label: "Not sure yet", description: "Happy to be guided" },
    ],
    allowExactDate: true,

    // Food, drink and hire together. Under £1,000 ends the funnel (see `exit`
    // and the note at the top). The descriptions are guides from the 2026
    // pack's hire fees plus its £85 banqueting menu.
    budgetRanges: [
      { id: "under-1000", label: "Under £1,000", description: "Best suited to a table booking", min: 0, max: 999 },
      { id: "1000-3000", label: "£1,000 – £3,000", description: "Private dining, or a midweek breakfast or lunch", min: 1000, max: 2999 },
      { id: "3000-6000", label: "£3,000 – £6,000", description: "The whole venue for an evening, Monday to Wednesday", min: 3000, max: 5999 },
      { id: "6000-12000", label: "£6,000 – £12,000", description: "The whole venue on a Thursday or Friday evening", min: 6000, max: 11999 },
      { id: "12000-plus", label: "£12,000+", description: "Saturdays, whole-day hire and weddings", min: 12000, max: null },
    ],

    callback: {
      weekdays: [1, 2, 3, 4, 5],
      daysToShow: 5,
      // `until` hides a slot for "today" once it has ended.
      slots: [
        { id: "morning", label: "Morning", description: "9am – 12pm", until: 12 },
        { id: "lunchtime", label: "Lunchtime", description: "12pm – 2pm", until: 14 },
        { id: "afternoon", label: "Afternoon", description: "2pm – 5pm", until: 17 },
      ],
    },

    qualification: {
      minGuests: 1,
      maxGuests: 150,
      minBudget: 1000,
      belowMinGuests: "needs_review",
      aboveMaxGuests: "needs_review",
      // The one hard stop: with `exit` set, this ends the funnel at the budget step.
      belowMinBudget: "not_suitable",
      borderline: "needs_review",
      minLeadDays: 14,
      shortNotice: "needs_review",
    },

    exit: {
      headline: "A table booking may suit you better",
      body: "For a budget under £1,000, booking a table for your group is usually the better fit: the same menu and the same view, with no hire fee.",
      actions: [
        { label: "Book a table", href: `${SITE}/pages/book-a-table` },
        { label: "See our menus", href: `${SITE}/pages/menus` },
      ],
    },

    outcomes: {
      qualified: {
        headline: "Thanks {firstName}, your enquiry is in.",
        body: "Our events team will check your date and call you at the time you picked to talk through menus, timings and a visit to the rooftop.",
      },
      needs_review: {
        headline: "Thanks {firstName}, your enquiry is in.",
        body: "Our events team will look over your details and call you at the time you picked to talk through what’s possible.",
      },
      not_suitable: {
        headline: "Thanks {firstName}.",
        body: "We’ve passed your details to our events team and they’ll be in touch if we can help.",
      },
    },

    stepCopy: {
      event: {
        title: "What are you planning?",
        // Shown before the first tap, where it encourages people to start.
        subtitle: "Six quick questions, about a minute. No obligation to book.",
      },
      guests: {
        title: "How many guests?",
        subtitle: "A rough number is fine. We seat up to 116, or 150 for drinks and canapés.",
      },
      date: {
        title: "When is it?",
        subtitle: "Choose your date if you have one, or a rough month. Monday to Wednesday costs the least.",
      },
      budget: {
        title: "What’s your total budget?",
        subtitle: "Food, drink and venue hire together. A three-course banquet is around £85 a head.",
      },
      callback: {
        title: "When’s best for a quick call?",
        subtitle: "Our events team will call to check your date and talk through menus, drinks and a visit.",
      },
      contact: {
        title: "Who should we call?",
        subtitle: "Last step. We’ll check your date and call you at the time you picked.",
      },
    },
  },

  tracking: {
    // GTM (GTM-MF9PFCPK, through Stape) is ClickBright's pasted code in
    // src/app/tracking-code.ts. Leave gtmId and metaPixelId empty here so
    // nothing loads twice.
    conversionOutcomes: ["qualified", "needs_review"],
    capiSendHashedContact: true,
  },

  landing: {
    about: {
      title: "Menus by John Burton-Race",
      body: "John, a multi-Michelin-starred chef, author and TV personality, leads our kitchen. For your event, John’s team will create a menu around your guests, the season and your budget, with produce from the region’s best butchers, fishmongers, growers and creameries.",
      image: PHOTO.chef,
      features: [
        {
          icon: "pin",
          title: "Five floors above Imperial Square",
          text: "Floor-to-ceiling windows and a panoramic terrace with sweeping views across the Cotswolds.",
        },
        {
          icon: "users",
          title: "The whole venue, just for you",
          text: "Restaurant, bar and terrace for your guests only, from 8am to midnight.",
        },
        {
          icon: "sparkle",
          title: "Set up the way you need",
          text: "Theatre, cabaret, boardroom or classroom for a conference, or long tables and a dance floor for a party.",
        },
        {
          icon: "music",
          title: "Ready to present",
          text: "A screen up to 75 inches, HDMI, USB-C and wireless casting, two handheld microphones and fast WiFi throughout.",
        },
      ],
    },

    spaces: {
      title: "Three ways to host",
      intro: "From our Private Dining Room for ten to the whole rooftop for 150.",
      items: [
        {
          name: "The whole venue",
          capacity: "Up to 116 seated, 150 standing",
          description:
            "Exclusive use of the restaurant, bar and terrace, from an early breakfast to a late finish. Room for a dance floor with up to 80 seated.",
          image: PHOTO.diningEvening,
          // 2026 pack, "Guide Minimum Spend & Prevailing Rates": Monday to Wednesday.
          pricesLabel: "Hire fee from, Monday to Wednesday",
          prices: [
            { when: "Breakfast", price: "£75" },
            { when: "Lunch", price: "£475" },
            { when: "Evening", price: "£950" },
            { when: "Whole day", price: "£1,250" },
          ],
          priceNote:
            "An evening is from £1,575 on a Thursday or Sunday and £2,500 on a Friday or Saturday, when a minimum spend on food and drink can apply too.",
        },
        {
          name: "Private Dining Room",
          capacity: "Up to 10 guests",
          description:
            "A private room for a dinner, a client lunch or a board meeting. For meetings it can be reserved between 8am and 12pm.",
          image: PHOTO.privateDining,
        },
        {
          name: "The Afternoon Tea Lounge",
          capacity: "Up to 40 guests",
          description:
            "For groups of more than 10 who don’t need the whole venue, we section off the Afternoon Tea Lounge and serve our banqueting menu.",
          image: PHOTO.diningPiano,
          priceNote: "Priced per guest from our banqueting menu, around £85 for three courses.",
        },
      ],
    },

    packages: {
      tone: "paper",
      title: "Food and drink",
      intro:
        "Guide prices from our 2026 menus. Menus change with the seasons and are tailored to your guests, budget and dietary needs.",
      groups: [
        {
          id: "dining",
          label: "Dining",
          items: [
            {
              name: "Banqueting menu",
              price: "£85",
              unit: "per guest",
              lines: ["Three courses, guide price", "Two courses also available", "2 January to 30 November"],
            },
            {
              name: "Christmas banqueting",
              price: "£75",
              unit: "per guest",
              lines: ["Three festive courses", "23 November to 24 December 2026", "Minimum 12 guests"],
            },
            {
              name: "Canapés",
              price: "From £5",
              unit: "each",
              lines: ["Five per guest recommended", "Bowl food and sharing menus too"],
            },
          ],
        },
        {
          id: "daytime",
          label: "Meetings and breakfasts",
          items: [
            {
              name: "Delegate package",
              price: "From £45",
              unit: "per guest",
              lines: ["Full or half day", "AV, arrival refreshments, lunch and an afternoon break", "Up to 150 delegates"],
            },
            {
              name: "Breakfast of Champions",
              price: "£27",
              unit: "per guest",
              lines: ["During the race meetings", "Breakfast and a drink"],
            },
          ],
        },
      ],
      note: "Your food and drink are taken from your minimum spend, and anything left over goes behind the bar for your guests. A discretionary 10% service charge is added.",
    },

    extras: {
      title: "Music and extras",
      intro: "Choose from our trusted entertainers and we’ll book them for you, or bring your own.",
      note: "Not included in the minimum spend. Any supplier you bring needs public liability insurance, sent to us four weeks before.",
      groups: [
        {
          title: "Music",
          rows: [
            { name: "Pianist", detail: "Per hour", price: "£50" },
            { name: "DJ", detail: "From", price: "£300" },
            { name: "Function band", detail: "From", price: "£1,800" },
          ],
        },
        {
          title: "Extras",
          rows: [
            { name: "White linen", detail: "Per guest", price: "£10" },
            { name: "Security", detail: "Per hour", price: "£65" },
            { name: "AV beyond our standard kit", detail: "From", price: "£185" },
            { name: "Crew or supplier meals", detail: "From, per person", price: "£35" },
            { name: "Late finish", detail: "Supplement", price: "£600" },
          ],
        },
      ],
    },

    reviews: {
      title: "From our hosts",
      // Word for word from the events pack's "Comments & Reviews" page, trimmed
      // with ellipses. Keep them verbatim: they sit in quotation marks.
      items: [
        {
          quote:
            "Our guests were raving (and still do) about how delicious the food was. Of course, the view itself was stunning which made the perfect backdrop as the sun was setting in the evening.",
          source: "The first wedding at The Nook",
        },
        {
          quote:
            "Myself and guests cannot fault anything about the event, the food, the service, the venue was first class.",
          source: "50th birthday dinner",
        },
        {
          quote: "Everything from service to food and atmosphere was absolutely faultless.",
          source: "Birthday celebration",
        },
      ],
      // The 2026 pack's "In Good Company" page.
      note: "Jo Malone London, Moët Hennessy, Pernod Ricard, Sainsbury’s, JM Finn and Hawkstone have all hosted here, and we host talks for Cheltenham Literature Festival.",
    },

    // The first photo fills the big slot, so it must be a full-size one.
    gallery: {
      title: "A look inside",
      images: [PHOTO.starryBar, PHOTO.banquetTable, PHOTO.banquetEvening, PHOTO.weddingGardens],
    },

    howItWorks: {
      title: "From enquiry to your event",
      steps: [
        {
          title: "Answer six quick questions",
          text: "About a minute. Your answers tell us which space and menus fit.",
        },
        {
          title: "We call you when it suits",
          text: "At the day and time you picked, to check your date and talk through your plans.",
        },
        {
          title: "Visit and plan your menu",
          text: "A 10% deposit secures your date. Then meet us on the rooftop to plan your layout and finalise your menu with our kitchen team.",
        },
      ],
    },

    faqs: {
      title: "Before you book",
      items: [
        {
          question: "Is there a hire fee or a minimum spend?",
          answer:
            "Every exclusive booking has a hire fee based on the day and time, from £75 for a breakfast Monday to Wednesday to £4,100 for a whole Friday or Saturday. On busier days a minimum spend on food and drink applies as well. We’ll give you the figures for your date when we call.",
        },
        {
          question: "How many guests can you host?",
          answer:
            "Up to 116 for a seated dinner, 80 with a dance floor and 150 standing for drinks and canapés. The Private Dining Room seats up to 10, and we can section off the Afternoon Tea Lounge for up to 40.",
        },
        {
          question: "Can we see the venue first?",
          answer: "Of course. We’ll arrange a visit when we call, so you can see the rooftop and the room set up.",
        },
        {
          question: "How do we secure a date?",
          answer:
            "A 10% deposit confirms your booking. The balance of your minimum spend is due six weeks before, with pre-orders and final numbers two weeks before.",
        },
        {
          question: "Can you cater for dietary needs?",
          answer:
            "Yes. Your menu is written for your event, so tell us about allergies and dietary needs and John’s team will plan around them.",
        },
        {
          question: "Do you host conferences and corporate events?",
          answer:
            "Yes, for up to 150. Delegate packages start from £45 a head with AV, arrival refreshments, lunch and an afternoon break, and we set the room theatre, cabaret, boardroom or classroom style. The Private Dining Room can be reserved for morning meetings of up to 10.",
        },
        {
          question: "Can we have music and dancing?",
          answer:
            "Yes. We can book a pianist, a DJ or a function band from our trusted suppliers, or you can bring your own. There’s room for a dance floor with up to 80 seated.",
        },
        {
          question: "Is service included?",
          answer: "A discretionary 10% service charge is added to the final bill.",
        },
      ],
    },

    visit: {
      title: "The Quadrangle, Imperial Square",
      text: "Five floors up, in the middle of Cheltenham and a short walk from the Promenade.",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=The+Nook+On+Five+The+Quadrangle+Imperial+Square+Cheltenham+GL50+1PZ",
    },
  },

  seo: {
    title: "Private Hire in Cheltenham | The Nook On Five rooftop restaurant",
    description:
      "Hire Cheltenham’s only rooftop restaurant for weddings, corporate events, birthdays and private dining. Up to 150 guests, menus by John Burton-Race. Check your date in about a minute.",
    // Paid-traffic page: keep it out of search so it doesn't compete with the
    // venue's own pages on thenookcheltenham.co.uk.
    noindex: true,
  },
};

export default config;
