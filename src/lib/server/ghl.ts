import "server-only";

export type GhlPayload = Record<string, string | number | boolean | null>;

export type ForwardResult = { ok: true; status: number; attempts: number } | { ok: false; status?: number; attempts: number; reason: string };

const ATTEMPTS = 3;
const TIMEOUT_MS = 8_000;
const BACKOFF_MS = [0, 500, 1500];

/**
 * The webhook URL is read from the server environment only. `envName` picks
 * another inbound webhook, e.g. GHL_CONTACT_WEBHOOK_URL for the venue's own
 * contact form (its own GHL workflow, so it never gets the private-hire emails).
 */
export function getWebhookUrl(envName = "GHL_WEBHOOK_URL"): URL | null {
  const raw = process.env[envName]?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    // https only; plain http is allowed for a local mock receiver during testing.
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol !== "https:" && !(local && url.protocol === "http:")) return null;
    return url;
  } catch {
    return null;
  }
}

function retryable(status: number) {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

/**
 * POST the lead to the GHL inbound webhook, retrying transient failures.
 * Never logs the payload: it contains personal data.
 */
export async function forwardToGhl(payload: GhlPayload, envName = "GHL_WEBHOOK_URL"): Promise<ForwardResult> {
  const url = getWebhookUrl(envName);
  if (!url) return { ok: false, attempts: 0, reason: `${envName} missing or not https` };

  let last: ForwardResult = { ok: false, attempts: 0, reason: "not attempted" };

  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    if (BACKOFF_MS[attempt - 1]) await new Promise((r) => setTimeout(r, BACKOFF_MS[attempt - 1]));
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
        redirect: "error",
      });
      // Drain the body so the connection can be reused.
      await res.text().catch(() => "");
      if (res.ok) return { ok: true, status: res.status, attempts: attempt };
      last = { ok: false, status: res.status, attempts: attempt, reason: `HTTP ${res.status}` };
      if (!retryable(res.status)) return last;
    } catch (err) {
      const name = err instanceof Error ? err.name : "Error";
      last = { ok: false, attempts: attempt, reason: name === "TimeoutError" ? "timeout" : `network (${name})` };
    }
  }
  return last;
}
