import { after, type NextRequest } from "next/server";
import { getClientConfig } from "@/clients";
import { eventIdFor, type LeadRequest, type LeadResponse } from "@/lib/lead";
import { normalisePhone, splitName } from "@/lib/contact";
import { qualify } from "@/lib/qualification";
import { todayIn } from "@/lib/dates";
import { buildLeadSchema, fieldErrors } from "@/lib/server/schema";
import {
  checkFingerprint,
  checkSubmission,
  clearPending,
  markDone,
  markPending,
  rateLimit,
  sha256,
} from "@/lib/server/guards";
import { buildGhlPayload } from "@/lib/server/payload";
import { forwardToGhl, getWebhookUrl } from "@/lib/server/ghl";
import { sendMetaLead } from "@/lib/server/meta-capi";

export const maxDuration = 30;

const MAX_BODY_BYTES = 16 * 1024;
/** Humans can't answer six questions faster than this. */
const MIN_COMPLETION_MS = 4_000;
const RATE_LIMIT = { perIp: 5, windowMs: 10 * 60_000 };

const NO_STORE = { "Cache-Control": "no-store" };

function reply(body: LeadResponse, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { ...NO_STORE, ...headers } });
}

function clientIp(req: NextRequest) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

/** Only accept posts from our own pages (plus any extra origins in ALLOWED_ORIGINS). */
function originAllowed(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    if (host && new URL(origin).host === host) return true;
  } catch {
    return false;
  }
  const extra = (process.env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return extra.includes(origin);
}

function log(msg: string, data: Record<string, unknown> = {}) {
  console.info(JSON.stringify({ msg, ...data }));
}

export async function POST(req: NextRequest) {
  const started = Date.now();
  const config = getClientConfig();

  if (!originAllowed(req)) {
    return reply({ ok: false, error: "forbidden", message: "Request not allowed." }, 403);
  }

  if (!req.headers.get("content-type")?.includes("application/json")) {
    return reply({ ok: false, error: "bad_request", message: "Expected JSON." }, 415);
  }

  const ip = clientIp(req);
  const limit = rateLimit(`lead:${sha256(ip)}`, RATE_LIMIT.perIp, RATE_LIMIT.windowMs);
  if (!limit.ok) {
    log("lead_rate_limited", { clientId: config.id });
    return reply(
      {
        ok: false,
        error: "rate_limited",
        message: `Too many attempts. Please wait a few minutes, or call us on ${config.contact.phone}.`,
      },
      429,
      { "Retry-After": String(limit.retryAfter) },
    );
  }

  // Read with a hard size cap before parsing.
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return reply({ ok: false, error: "bad_request", message: "Request too large." }, 413);
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return reply({ ok: false, error: "bad_request", message: "Invalid JSON." }, 400);
  }

  const parsed = buildLeadSchema(config).safeParse(json);
  if (!parsed.success) {
    return reply(
      {
        ok: false,
        error: "validation",
        message: "Please check the highlighted answers.",
        fieldErrors: fieldErrors(parsed.error),
      },
      400,
    );
  }
  const lead = parsed.data as LeadRequest;
  const eventId = eventIdFor(lead.submissionId);

  // Bots: fill the hidden field or answer impossibly fast. Pretend it worked.
  if (lead.website || lead.elapsedMs < MIN_COMPLETION_MS) {
    log("lead_bot_suspected", { clientId: config.id, honeypot: Boolean(lead.website) });
    return reply({ ok: true, outcome: "needs_review", eventId, conversion: false });
  }

  // Same submission id: double click, retry after a slow network, refresh.
  const existing = checkSubmission(lead.submissionId);
  if (existing?.state === "done") return reply(existing.response);
  if (existing?.state === "pending") {
    return reply(
      { ok: false, error: "in_progress", message: "We’re still sending your enquiry. One moment…" },
      409,
    );
  }

  const phoneE164 = normalisePhone(lead.phone, config.venue.phoneCountryCode)!;
  const { first, last } = splitName(lead.name);
  const today = todayIn(config.venue.timezone);
  const { outcome, reasons } = qualify(config, lead, today);
  const conversion = config.tracking.conversionOutcomes.includes(outcome);
  const response = { ok: true as const, outcome, eventId, conversion };

  // Same person + same event from another tab or a second run of the funnel.
  const fingerprint = sha256(
    [config.id, lead.email.trim().toLowerCase(), phoneE164, lead.eventType, lead.eventDate || lead.timeframe].join("|"),
  );
  const repeat = checkFingerprint(fingerprint);
  if (repeat) {
    log("lead_duplicate", { clientId: config.id, submissionId: lead.submissionId });
    return reply(repeat);
  }

  if (!getWebhookUrl()) {
    console.error(JSON.stringify({ msg: "lead_config_error", reason: "GHL_WEBHOOK_URL missing or invalid" }));
    return reply(
      {
        ok: false,
        error: "upstream",
        message: `Sorry, we couldn’t send your enquiry just now. Please call us on ${config.contact.phone}.`,
      },
      503,
    );
  }

  const origin = new URL(req.url).origin;
  const landing = lead.attribution?.landing_page;
  const pageUrl = `${origin}${landing && landing.startsWith("/") ? landing : "/"}`;

  markPending(lead.submissionId);
  const result = await forwardToGhl(
    buildGhlPayload({ config, lead, phoneE164, firstName: first, lastName: last, outcome, reasons, pageUrl }),
  );

  if (!result.ok) {
    clearPending(lead.submissionId);
    console.error(
      JSON.stringify({
        msg: "lead_forward_failed",
        clientId: config.id,
        submissionId: lead.submissionId,
        reason: result.reason,
        status: result.status,
        attempts: result.attempts,
      }),
    );
    return reply(
      {
        ok: false,
        error: "upstream",
        message: `Sorry, we couldn’t send your enquiry just now. Please try again, or call us on ${config.contact.phone}.`,
      },
      502,
    );
  }

  markDone(lead.submissionId, fingerprint, response);
  log("lead_forwarded", {
    clientId: config.id,
    submissionId: lead.submissionId,
    outcome,
    attempts: result.attempts,
    ms: Date.now() - started,
  });

  if (conversion) {
    const userAgent = req.headers.get("user-agent") ?? undefined;
    const fbp = req.cookies.get("_fbp")?.value;
    const fbclid = lead.attribution?.fbclid;
    const fbc = req.cookies.get("_fbc")?.value ?? (fbclid ? `fb.1.${Date.now()}.${fbclid}` : undefined);

    // Runs after the response is sent, so tracking never slows the lead down.
    after(() =>
      sendMetaLead({
        config,
        eventId,
        eventSourceUrl: pageUrl,
        ip: ip === "unknown" ? undefined : ip,
        userAgent,
        fbp,
        fbc,
        contact: {
          email: lead.email,
          phoneE164,
          firstName: first,
          lastName: last,
        },
        customData: {
          content_category: "private_hire",
          content_name: lead.eventType,
          lead_outcome: outcome,
          guest_band: lead.guests,
          budget_band: lead.budget,
        },
      }),
    );
  }

  return reply(response);
}
