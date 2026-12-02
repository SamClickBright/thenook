import type { ClientConfig, ImageAsset } from "@/config/types";

/**
 * The Nook On Five, The Quadrangle, Imperial Square, Cheltenham GL50 1PZ.
 * Cheltenham's only rooftop restaurant, on the fifth floor, with John
 * Burton-Race as executive chef.
 *
 * Edit this file to change copy, images, colours, thresholds and contact
 * details. Secrets (GHL webhook URL, Meta CAPI token) go in env vars, never here.
 *
 * Sources: thenookcheltenham.co.uk (private hire, weddings, private dining
 * room, the story), the venue's "Events Pack '25" PDF, and the calls with Ed
 * Surman (3 Sep, 6 Nov and 9 Nov 2026).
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
 * - Prices. The menu, drinks and extras prices are from the 2025 events pack.
 *   Exclusive-hire fees and minimum spends are NOT shown: the 2025 pack says an
 *   evening hire fee of £2,100 plus a minimum spend of none (Mon–Tue), £2,000
 *   (Wed), £6,800 (Thu), £7,800 (Fri) and £12,000 (Sat), but on the 6 Nov call
 *   Ed put hire fees anywhere from £200 to £7,000. The budget-step
 *   descriptions are guides built from the pack figures.
 * - The one hard stop: budgets under £1,000 (the Chef's Table minimum spend,
 *   the smallest private booking) see the exit screen instead of the form.
 * - Callback days and times: Monday to Friday, 9am to 5pm (the salesperson
 *   works office hours).
 * - Photos come from the events pack and the website. The pack's are cut from
 *   its 1190px pages, so they're fine on phones but a little soft in the big
 *   desktop panel. Ask Daisy for the originals.
 * - Timeframe labels name months: roll them forward each month.
 * - Guest quotes are from the events pack's "Comments & Reviews" page. Check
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
  corporateLunch: {
    src: `${IMG}/corporate-lunch.jpg`,
    alt: "A business lunch at long tables beside the restaurant’s big windows",
  },
  privateDining: {
    src: `${IMG}/private-dining-room.jpg`,
    alt: "A table laid for a private dinner, with crystal glasses and dried flowers",
  },
  diningEvening: {
    src: `${IMG}/dining-room-evening.jpg`,
    alt: "The restaurant in the evening: velvet chairs, chandeliers and tall windows",
  },
  diningPiano: {
    src: `${IMG}/dining-room-piano.jpg`,
    alt: "A full restaurant at lunch with the pianist playing in the foreground",
  },
  longTable: {
    src: `${IMG}/long-table.jpg`,
    alt: "One long table laid for a celebration dinner",
  },
  goldenHourBar: {
    src: `${IMG}/golden-hour-bar.jpg`,
    alt: "The cocktail bar at sunset with white flowers",
  },
  goldenRoom: {
    src: `${IMG}/golden-room.jpg`,
    alt: "Tables laid for an evening event in warm light",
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
      "Weddings, work events, birthdays and private dinners for 6 to 150 guests, five storeys above Imperial Square, with menus by John Burton-Race.",
    trustPoints: ["Up to 116 seated", "Menus by John Burton-Race", "Five storeys above Imperial Square"],
    keyFacts: [
      { label: "Seated dinner", value: "Up to 116" },
      { label: "Drinks and canapés", value: "Up to 150" },
      { label: "Private dining room", value: "6 to 10" },
    ],
    mark: "glass",
    reassurance: "Six quick questions, about a minute. No obligation to book.",
  },

  theme: {
    colors: {
      // Daylight on the rooftop: near-white, bottle green from the logo,
      // sage from the events pack. Claret (the pack's script headings and
      // the wine list) is kept only for the next thing to tap.
      brand: "#1C3B31",
      brandContrast: "#FFFFFF",
      accent: "#5E7D67",
      accentSoft: "#E1E9E0",
      accentContrast: "#FFFFFF",
      background: "#FCFCFA",
      surface: "#F2F5F0",
      text: "#1F2A25",
      mutedText: "#4B5A53",
      border: "#C9D3CA",
      panel: "#16302A",
      panelContrast: "#F6F8F4",
      panelAccent: "#B7CCB9",
      danger: "#A63A14",
      action: "#8A2343",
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
    fonts: { display: "eb-garamond", body: "instrument-sans" },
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
        description: "Dinners, conferences, breakfast meetings and launches",
        image: PHOTO.corporateLunch,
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
        description: "The Chef’s Table and dinners for 6 to 10",
        image: PHOTO.privateDining,
      },
      {
        id: "christmas",
        label: "Christmas party",
        description: "Festive parties for teams, family and friends",
      },
      {
        id: "other",
        label: "Something else",
        description: "Filming, launches, charity dinners and more",
      },
    ],

    // Descriptions point to the space that fits (events pack: 116 seated,
    // 80 with a dance floor, 150 for canapés; private dining room 6 to 10;
    // the Afternoon Tea Lounge sectioned off for up to 40).
    guestRanges: [
      { id: "up-to-10", label: "Up to 10", description: "The private dining room or Chef’s Table", min: 1, max: 10 },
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

    // Food, drink and hire together. Under £1,000 is below the Chef's Table
    // minimum spend, so it ends the funnel (see `exit`). The descriptions use
    // the 2025 pack's hire fees and minimum spends as a guide (see the top).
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
      headline: "Private hire starts from £1,000",
      body: "That’s the minimum spend for our Chef’s Table, our smallest private booking. For a smaller budget, book a table for your group and enjoy the same menu and the same view.",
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
        subtitle: "Food, drink and venue hire together. Dinner menus start from £60 a head.",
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
    // ClickBright set up a new GTM container on the onboarding call (9 Nov).
    // Paste its Stape head and noscript code into src/app/layout.tsx when
    // it's ready, and leave gtmId empty here so GTM doesn't load twice.
    conversionOutcomes: ["qualified", "needs_review"],
    capiSendHashedContact: true,
  },

  landing: {
    about: {
      title: "Menus by John Burton-Race",
      body: "John, a multi-Michelin-starred chef, leads our kitchen. Every event menu is written for you: you’ll sit down with John to plan it around the season, your guests and any dietary needs, from canapés to a six-course tasting menu.",
      image: PHOTO.chef,
      features: [
        {
          icon: "pin",
          title: "Five storeys above Imperial Square",
          text: "Tall windows and a terrace with views out to Cleeve Hill and Leckhampton Hill.",
        },
        {
          icon: "users",
          title: "The whole venue, just for you",
          text: "Restaurant, cocktail bar and terrace for your guests only, from 8am to midnight.",
        },
        {
          icon: "sparkle",
          title: "A red carpet arrival",
          text: "Weddings start with a red carpet entrance and the Deli downstairs to yourselves for the first hour.",
        },
        {
          icon: "music",
          title: "Ready for speeches and presentations",
          text: "Two microphones, easels and presentation kit, with your menus and table plan printed for you.",
        },
      ],
    },

    spaces: {
      title: "Three ways to host",
      intro: "From a chef’s table for ten to the whole rooftop for 150.",
      items: [
        {
          name: "The whole venue",
          capacity: "Up to 116 seated, 150 standing",
          description:
            "Exclusive use of the restaurant, cocktail bar and terrace for weddings, parties and corporate events, by day or evening. Room for a dance floor with up to 80 seated.",
          image: PHOTO.diningEvening,
          priceNote: "Lowest Monday to Wednesday. We’ll give you the hire fee and minimum spend for your date when we call.",
        },
        {
          name: "Private dining room",
          capacity: "6 to 10 guests",
          description:
            "A private room off the restaurant with views into the kitchen and out to the Cotswolds. Book it for a morning meeting, a dinner, or the Chef’s Table: seven courses with wine pairings.",
          image: PHOTO.privateDining,
          prices: [{ when: "Chef’s Table", price: "£1,000" }],
        },
        {
          name: "A section of the restaurant",
          capacity: "Up to 40 guests",
          description:
            "For a big group that doesn’t need the whole venue: we section off the Afternoon Tea Lounge and serve our banqueting menu.",
          image: PHOTO.diningPiano,
          priceNote: "Priced per guest from our banqueting menu.",
        },
      ],
    },

    packages: {
      tone: "paper",
      title: "Menus and drinks",
      intro: "Starting prices per guest. John finalises your menu with you, so treat these as a guide.",
      groups: [
        {
          id: "dining",
          label: "Dining",
          items: [
            { name: "Two courses", price: "£60", unit: "per guest", lines: ["From the à la carte menu", "Choices for your guests to pre-order"] },
            { name: "Three courses", price: "£75", unit: "per guest", lines: ["Starter, main and dessert", "From the à la carte menu"] },
            { name: "Five-course tasting", price: "£90", unit: "per guest", lines: ["John’s tasting menu", "Served to the whole table"] },
            { name: "Six-course tasting", price: "£110", unit: "per guest", lines: ["The full tasting menu", "Add wine pairings"] },
          ],
        },
        {
          id: "reception",
          label: "Reception and drinks",
          items: [
            {
              name: "Reception",
              price: "£45",
              unit: "per guest",
              lines: ["English sparkling wine on arrival", "A second glass for the toast", "Five canapés each"],
            },
            { name: "Wine with dinner", price: "£19", unit: "per guest", lines: ["Half a bottle of wine each"] },
            { name: "English sparkling", price: "£21", unit: "per guest", lines: ["Half a bottle each"] },
            { name: "Champagne", price: "£40", unit: "per guest", lines: ["Half a bottle each"] },
          ],
        },
        {
          id: "daytime",
          label: "Daytime",
          items: [
            { name: "Afternoon tea", price: "£35", unit: "per guest", lines: ["Sandwiches, scones and cakes", "Tea and coffee"] },
            {
              name: "Evening charcuterie",
              price: "£25",
              unit: "per guest",
              lines: ["Served 9pm – 10pm", "For guests staying late"],
            },
          ],
        },
      ],
      note: "Food and drink count towards your minimum spend. Cocktails and beer are priced by choice and quantity.",
    },

    extras: {
      title: "Music and extras",
      intro: "Our pianist plays the restaurant’s grand piano, or bring in a DJ or band.",
      note: "Charged on top of your minimum spend.",
      groups: [
        {
          title: "Music",
          rows: [
            { name: "Pianist", detail: "Per hour", price: "£100" },
            { name: "DJ", detail: "From", price: "£500" },
            { name: "Function band", detail: "From", price: "£1,600" },
          ],
        },
        {
          title: "Extras",
          rows: [
            { name: "White linen", detail: "Tablecloths and napkins, per guest", price: "£2" },
            { name: "The Deli, Monday to Thursday", detail: "To yourselves for a whole wedding reception", price: "£1,500" },
            { name: "The Deli, Friday to Sunday", detail: "To yourselves for a whole wedding reception", price: "£3,000" },
            { name: "Security", detail: "Sunday to Thursday, per hour", price: "£80" },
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
      note: "Channel 5, Jo Malone London, the Financial Times and Hawkstone have hosted here, and we host talks for the Cheltenham Literature Festival.",
    },

    // The first photo fills the big slot, so it must be a full-size one.
    gallery: {
      title: "A look inside",
      images: [PHOTO.goldenRoom, PHOTO.longTable, PHOTO.goldenHourBar, PHOTO.weddingGardens],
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
          text: "A 10% deposit holds your date. Then meet us at The Nook to plan the layout, and plan your menu with John.",
        },
      ],
    },

    faqs: {
      title: "Before you book",
      items: [
        {
          question: "Is there a hire fee or a minimum spend?",
          answer:
            "Booking the whole venue has a hire fee, and later in the week a minimum spend on food and drink as well. Monday to Wednesday costs the least. We’ll give you the figures for your date when we call.",
        },
        {
          question: "How many guests can you host?",
          answer:
            "Up to 116 for a seated dinner, 80 with a dance floor and 150 for drinks and canapés. The private dining room seats 6 to 10, and we can section off part of the restaurant for up to 40.",
        },
        {
          question: "Can we see the venue first?",
          answer: "Of course. We’ll arrange a visit when we call, so you can see the rooftop and the room set up.",
        },
        {
          question: "How do we secure a date?",
          answer:
            "A 10% deposit holds your date. The rest of the minimum spend is due six weeks before, with final numbers and pre-orders two weeks before.",
        },
        {
          question: "Can you cater for dietary needs?",
          answer:
            "Yes. Your menu is written for your event, so tell us about allergies and dietary needs and John’s team will plan around them.",
        },
        {
          question: "Do you host conferences and corporate events?",
          answer:
            "Yes: breakfast meetings, lunches, dinners, launches and talks, with microphones and presentation kit. The private dining room works for morning meetings of up to 10.",
        },
        {
          question: "Can we have music and dancing?",
          answer:
            "Yes. Book our pianist, a DJ or a function band, or bring your own. There’s room for a dance floor with up to 80 seated.",
        },
        {
          question: "Is service included?",
          answer: "A discretionary 10% service charge is added to the final bill.",
        },
      ],
    },

    visit: {
      title: "The Quadrangle, Imperial Square",
      text: "On the fifth floor, in the middle of Cheltenham and a short walk from the Promenade.",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=The+Nook+On+Five+The+Quadrangle+Imperial+Square+Cheltenham+GL50+1PZ",
    },
  },

  seo: {
    title: "Private Hire in Cheltenham | The Nook On Five rooftop restaurant",
    description:
      "Hire Cheltenham’s only rooftop restaurant for weddings, corporate events, birthdays and private dining. 6 to 150 guests, menus by John Burton-Race. Check your date in about a minute.",
    // Paid-traffic page: keep it out of search so it doesn't compete with the
    // venue's own pages on thenookcheltenham.co.uk.
    noindex: true,
  },
};

export default config;
