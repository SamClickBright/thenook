import {
  Alegreya,
  Alegreya_Sans,
  Bricolage_Grotesque,
  Cormorant_Garamond,
  DM_Sans,
  EB_Garamond,
  Fraunces,
  Hanken_Grotesk,
  Instrument_Sans,
  Inter,
  Manrope,
  Newsreader,
  Playfair_Display,
} from "next/font/google";
import type { BodyFont, DisplayFont } from "@/config/types";

/*
 * Font options a client config can pick from. Every option writes the same CSS
 * variable, and only the chosen pair's class is applied to <html>, so only the
 * chosen files are downloaded. Only the pair in use should have preload on
 * (currently Cormorant Garamond + Instrument Sans); flip the flags if a client picks
 * another pair.
 */

/* EB Garamond: a book Garamond, sturdier than Cormorant at heading sizes. */
const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--ff-display",
  display: "swap",
  preload: false,
});
/* Instrument Sans: a clear, slightly narrow grotesque that sits well beside Garamond. */
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--ff-body",
  display: "swap",
});

/* Alegreya: an old-style serif with a calligraphic hand; Alegreya Sans is its companion. */
const alegreya = Alegreya({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--ff-display",
  display: "swap",
  preload: false,
});
const alegreyaSans = Alegreya_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--ff-body",
  display: "swap",
  preload: false,
});

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--ff-display",
  display: "swap",
  preload: false,
});

/* Bricolage for both roles: headings get weight and width from globals.css. */
const bricolageDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--ff-display",
  display: "swap",
  preload: false,
});
const bricolageBody = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--ff-body",
  display: "swap",
  preload: false,
});

/* Cormorant Garamond: The Nook's own face (events pack and website). Set at
 * 600 for headings in globals.css, which holds up on phones. */
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--ff-display",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--ff-display",
  display: "swap",
  preload: false,
});

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--ff-display",
  display: "swap",
  preload: false,
});

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--ff-body", display: "swap", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--ff-body", display: "swap", preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--ff-body", display: "swap", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--ff-body", display: "swap", preload: false });

const display: Record<DisplayFont, { variable: string }> = {
  newsreader,
  cormorant,
  playfair,
  fraunces,
  bricolage: bricolageDisplay,
  alegreya,
  "eb-garamond": ebGaramond,
};
const body: Record<BodyFont, { variable: string }> = {
  hanken,
  manrope,
  inter,
  "dm-sans": dmSans,
  bricolage: bricolageBody,
  "alegreya-sans": alegreyaSans,
  "instrument-sans": instrumentSans,
};

export function fontClasses(fonts: { display: DisplayFont; body: BodyFont }) {
  return `${display[fonts.display].variable} ${body[fonts.body].variable}`;
}
