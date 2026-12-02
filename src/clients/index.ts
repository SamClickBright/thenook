import type { ClientConfig } from "@/config/types";
import theNook from "./the-nook/config";

/**
 * Register every client here. Each Vercel project picks one with the
 * CLIENT_ID env var, so one codebase serves many venues.
 */
const clients: Record<string, ClientConfig> = {
  [theNook.id]: theNook,
};

const LOCAL_DEFAULT = theNook.id;

let cached: ClientConfig | null = null;

export function getClientConfig(): ClientConfig {
  if (cached) return cached;

  const requested = process.env.CLIENT_ID?.trim();
  const ids = Object.keys(clients);
  // With one client registered there's nothing to choose, so CLIENT_ID is optional.
  // With several, a deploy must say which one, so a page never shows the wrong venue.
  if (!requested && process.env.VERCEL && ids.length > 1) {
    throw new Error(
      "CLIENT_ID is not set. Add it in Vercel → Settings → Environment Variables " +
        `(one of: ${ids.join(", ")}).`,
    );
  }

  const id = requested || (ids.length === 1 ? ids[0] : LOCAL_DEFAULT);
  const config = clients[id];
  if (!config) {
    throw new Error(
      `Unknown CLIENT_ID "${id}". Registered clients: ${Object.keys(clients).join(", ")}.`,
    );
  }

  validateConfig(config);
  cached = config;
  return config;
}

/** Catch config mistakes at build time instead of in front of a lead. */
function validateConfig(c: ClientConfig) {
  const problems: string[] = [];
  const f = c.funnel;

  const unique = (name: string, ids: string[]) => {
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (dupes.length) problems.push(`${name}: duplicate ids ${dupes.join(", ")}`);
    if (ids.some((id) => !/^[a-z0-9][a-z0-9-]*$/.test(id)))
      problems.push(`${name}: ids must be lowercase letters, numbers and dashes`);
    if (ids.length === 0) problems.push(`${name}: needs at least one option`);
  };

  unique("eventTypes", f.eventTypes.map((o) => o.id));
  unique("guestRanges", f.guestRanges.map((o) => o.id));
  unique("budgetRanges", f.budgetRanges.map((o) => o.id));
  unique("timeframes", f.timeframes.map((o) => o.id));
  unique("callback.slots", f.callback.slots.map((o) => o.id));

  if (f.timeframes.some((t) => t.id === "exact"))
    problems.push('timeframes: "exact" is reserved for the date picker');

  for (const r of [...f.guestRanges, ...f.budgetRanges]) {
    if (r.max !== null && r.max < r.min) problems.push(`range "${r.id}": max is below min`);
  }

  const q = f.qualification;
  if (q.minGuests > q.maxGuests) problems.push("qualification: minGuests is above maxGuests");
  if (f.callback.weekdays.some((d) => d < 0 || d > 6))
    problems.push("callback.weekdays: use 0 (Sunday) to 6 (Saturday)");
  if (f.callback.weekdays.length === 0) problems.push("callback.weekdays: add at least one day");
  if (f.callback.daysToShow < 1 || f.callback.daysToShow > 14)
    problems.push("callback.daysToShow: use 1 – 14");

  const { paper, ...colors } = c.theme.colors;
  const hexes: [string, string | undefined][] = [
    ...Object.entries(colors).map(([k, v]) => [`theme.colors.${k}`, v] as [string, string | undefined]),
    ...Object.entries(paper ?? {}).map(([k, v]) => [`theme.colors.paper.${k}`, v] as [string, string]),
  ];
  for (const [key, value] of hexes) {
    if (value !== undefined && !/^#[0-9a-fA-F]{6}$/.test(value)) problems.push(`${key}: use a 6-digit hex colour`);
  }

  if (!/^\+\d{8,15}$/.test(c.contact.phoneHref))
    problems.push("contact.phoneHref: use E.164 format, e.g. +441792981444");

  if (c.tracking.gtmId && !/^GTM-[A-Z0-9]+$/.test(c.tracking.gtmId))
    problems.push('tracking.gtmId: expected "GTM-XXXXXXX"');
  if (c.tracking.gtmOrigin && !/^https:\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(c.tracking.gtmOrigin))
    problems.push('tracking.gtmOrigin: expected an https origin, e.g. "https://sst.example.com"');
  if (c.tracking.metaPixelId && !/^\d{6,20}$/.test(c.tracking.metaPixelId))
    problems.push("tracking.metaPixelId: digits only");

  if (problems.length) {
    throw new Error(`Client config "${c.id}" has problems:\n- ${problems.join("\n- ")}`);
  }
}
