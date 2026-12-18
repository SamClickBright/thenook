import { after, type NextRequest } from "next/server";
import { getClientConfig } from "@/clients";
import { normalisePhone, splitName } from "@/lib/contact";
import { rateLimit, sha256 } from "@/lib/server/guards";
import { forwardToGhl, getWebhookUrl, type GhlPayload } from "@/lib/server/ghl";

/**
 * Relay for the venue's own website contact form (a Shopify theme form at
 * thenookcheltenham.co.uk/pages/contact-us). A small script on that page posts
 * each message here once Shopify has accepted it (hCaptcha passed), and this
 * forwards it to its own GHL inbound webhook, GHL_CONTACT_WEBHOOK_URL. The
 * webhook URL stays on the server, so it never appears in the venue's page
 * source. The Shopify form keeps emailing the venue exactly as before.
 *
 * The page sends text/plain JSON with fetch(..., { mode: "no-cors" }), so there
 * is no preflight and it never reads the reply.
 */

export const maxDuration = 30;

const ENV = "GHL_CONTACT_WEBHOOK_URL";
const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT = { perIp: 5, windowMs: 10 * 60_000 };
const DUPLICATE_MS = 10 * 60_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Same message from the same address within 10 minutes: forward it once. */
const recent = new Map<string, number>();

/** The venue's website (apex and www), plus any extra origins in CONTACT_FORM_ORIGINS. */
function allowedOrigins(websiteUrl: string) {
  const origins = new Set<string>();
  try {
    const site = new URL(websiteUrl);
    const bare = site.hostname.replace(/^www\./, "");
    origins.add(`${site.protocol}//${bare}`);
    origins.add(`${site.protocol}//www.${bare}`);
  } catch {
    // No website configured: only the extra origins below.
  }
  for (const o of (process.env.CONTACT_FORM_ORIGINS ?? "").split(",")) if (o.trim()) origins.add(o.trim());
  return origins;
}

function corsHeaders(origin: string | null, allowed: Set<string>): Record<string, string> {
  const headers: Record<string, string> = { "Cache-Control": "no-store", Vary: "Origin" };
  if (origin && allowed.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

function clientIp(req: NextRequest) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

function log(msg: string, data: Record<string, unknown> = {}) {
  console.info(JSON.stringify({ msg, ...data }));
}

/** A trimmed string of at most `max` characters, or "". */
function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function OPTIONS(req: NextRequest) {
  const config = getClientConfig();
  const origin = req.headers.get("origin");
  const allowed = allowedOrigins(config.venue.websiteUrl);
  return new Response(null, { status: allowed.has(origin ?? "") ? 204 : 403, headers: corsHeaders(origin, allowed) });
}

export async function POST(req: NextRequest) {
  const config = getClientConfig();
  const origin = req.headers.get("origin");
  const allowed = allowedOrigins(config.venue.websiteUrl);
  const headers = corsHeaders(origin, allowed);
  const reply = (body: Record<string, unknown>, status: number) => Response.json(body, { status, headers });

  if (!origin || !allowed.has(origin)) return reply({ ok: false, error: "forbidden" }, 403);

  const limited = rateLimit(`contact:${clientIp(req)}`, RATE_LIMIT.perIp, RATE_LIMIT.windowMs);
  if (!limited.ok) return reply({ ok: false, error: "rate_limited" }, 429);

  const raw = await req.text().catch(() => "");
  if (!raw || raw.length > MAX_BODY_BYTES) return reply({ ok: false, error: "bad_request" }, 400);

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return reply({ ok: false, error: "bad_request" }, 400);
  }

  const name = text(body.name, 120);
  const email = text(body.email, 200).toLowerCase();
  const phoneRaw = text(body.phone, 40);
  const heard = text(body.heard, 300);
  const message = text(body.message, 5000);
  const page = text(body.page, 500);

  // Shopify's own form already requires name, email and message.
  if (!name || !EMAIL.test(email) || !message) return reply({ ok: false, error: "validation" }, 400);

  if (!getWebhookUrl(ENV)) {
    log("contact_relay_not_configured", { clientId: config.id });
    return reply({ ok: false, error: "not_configured" }, 503);
  }

  const now = Date.now();
  for (const [key, at] of recent) if (now - at > DUPLICATE_MS) recent.delete(key);
  const fingerprint = sha256(`${email}\n${message}`);
  if (recent.has(fingerprint)) {
    log("contact_duplicate", { clientId: config.id });
    return reply({ ok: true, duplicate: true }, 202);
  }
  recent.set(fingerprint, now);

  const { first, last } = splitName(name);
  const submissionId = crypto.randomUUID();
  // Only keep a page address from the venue's own site.
  const pageUrl = [...allowed].some((o) => page.startsWith(`${o}/`)) ? page : `${origin}/`;

  const payload: GhlPayload = {
    first_name: first,
    last_name: last,
    full_name: name,
    email,
    phone: phoneRaw ? (normalisePhone(phoneRaw, config.venue.phoneCountryCode) ?? phoneRaw) : "",
    how_heard: heard,
    message,
    source: "Website contact form",
    tags: "website-contact-form",
    venue: config.venue.name,
    client_id: config.id,
    page_url: pageUrl,
    submission_id: submissionId,
    submitted_at: new Date(now).toISOString(),
  };

  // Reply at once; forward after the response (the page doesn't wait).
  after(async () => {
    const result = await forwardToGhl(payload, ENV);
    if (result.ok) {
      log("contact_forwarded", { clientId: config.id, submissionId, status: result.status, attempts: result.attempts });
    } else {
      recent.delete(fingerprint);
      log("contact_forward_failed", { clientId: config.id, submissionId, reason: result.reason, status: result.status });
    }
  });

  return reply({ ok: true }, 202);
}
