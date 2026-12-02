"use client";

import Link from "next/link";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { ClientConfig, ImageAsset } from "@/config/types";
import { cn, Logo } from "@/components/Brand";
import { ArrowLeft, Mail, Phone } from "@/components/icons";
import { formatParts, isIsoDate } from "@/lib/dates";
import { metaEvent, pushEvent } from "@/lib/tracking";
import { keys, readJson, writeJson, type StoredResult } from "@/lib/storage";
import { DesktopVisual } from "./funnel/Visual";

const noopSubscribe = () => () => {};

function readRaw(key: string) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function ThankYou({ config }: { config: ClientConfig }) {
  const key = keys.result(config.id);
  // undefined on the server / first paint, then the stored result (or null).
  const raw = useSyncExternalStore(noopSubscribe, () => readRaw(key), () => undefined);
  const result = useMemo<StoredResult | null | undefined>(() => {
    if (raw === undefined) return undefined;
    try {
      return raw ? (JSON.parse(raw) as StoredResult) : null;
    } catch {
      return null;
    }
  }, [raw]);

  useEffect(() => {
    const stored = readJson<StoredResult>(key);
    if (!stored || stored.tracked) return;

    // Fire once per enquiry. Refreshing this page or visiting it directly never re-fires.
    const params = {
      venue: config.id,
      lead_outcome: stored.outcome,
      event_type: stored.eventType,
      guest_band: stored.guests,
      budget_band: stored.budget,
      timeframe: stored.timeframe,
    };
    pushEvent("funnel_complete", { ...params, event_id: stored.eventId });
    if (stored.conversion) {
      pushEvent("generate_lead", { ...params, event_id: stored.eventId, currency: config.venue.currency });
      metaEvent(
        "Lead",
        { content_category: "private_hire", content_name: stored.eventType, lead_outcome: stored.outcome },
        { eventId: stored.eventId },
      );
    }
    writeJson(key, { ...stored, tracked: true });
  }, [key, config.id, config.venue.currency]);

  const f = config.funnel;
  const outcome = result?.outcome;
  const copy = outcome ? f.outcomes[outcome] : null;
  const firstName = result?.firstName?.trim();
  const fill = (s: string) =>
    firstName ? s.replaceAll("{firstName}", firstName) : s.replace(/,?\s*\{firstName\}/g, "");

  const event = f.eventTypes.find((e) => e.id === result?.eventType);
  const image: ImageAsset = event?.image ?? config.branding.heroImage;
  const slot = f.callback.slots.find((s) => s.id === result?.callbackTime);
  const timeLabel = slot ? `${slot.label}, ${slot.description}` : "At any time";

  const headline = copy ? fill(copy.headline) : "Thank you for your enquiry.";
  const body = copy
    ? fill(copy.body)
    : "Our events team will be in touch within one working day. If you’d like to talk sooner, give us a call.";
  const showCallback = outcome === "qualified" || outcome === "needs_review";

  const callDate = result?.callbackDay && isIsoDate(result.callbackDay) ? formatParts(result.callbackDay) : null;

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <DesktopVisual config={config} image={image}>
        <p className="mt-8 max-w-sm text-[16px] leading-relaxed text-panel-contrast/85">
          {config.venue.name}, {config.venue.location}
        </p>
      </DesktopVisual>

      <main className="flex min-h-dvh flex-col overflow-x-clip">
        <header className="flex h-16 items-center justify-between border-b border-line px-5 sm:px-8 lg:hidden">
          <Logo config={config} variant="dark" className="h-[52px]" />
        </header>

        <div className="flex flex-1 flex-col justify-center px-5 py-10 sm:px-8 lg:px-14 xl:px-20">
          <div
            className={cn(
              "mx-auto w-full max-w-[560px] transition-opacity duration-500",
              result === undefined ? "opacity-0" : "opacity-100",
            )}
          >
            <span className="grid size-14 animate-pop place-items-center rounded-full bg-brand text-accent-soft">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="48"
                  className="animate-draw"
                />
              </svg>
            </span>

            <h1 className="mt-7 font-display text-[2.35rem] leading-[1.06] font-medium tracking-[-0.02em] text-brand text-balance sm:text-[2.9rem]">
              {headline}
            </h1>
            <p className="mt-4 max-w-[54ch] text-[18px] leading-relaxed text-ink text-pretty">{body}</p>

            {/* The call is what happens next, so it's the focus of the page. */}
            {showCallback ? (
              <div className="mt-9 flex items-center gap-5 rounded-2xl border border-ink/30 bg-surface p-5 sm:p-6">
                {/* Calendar block for the call, matching the picker. */}
                <div className="flex h-[96px] w-[80px] shrink-0 flex-col items-center justify-center self-start rounded-xl bg-brand text-brand-contrast">
                  {callDate ? (
                    <>
                      <span className="text-[14px] font-semibold text-brand-contrast/85">{callDate.weekdayShort}</span>
                      <span className="tabular mt-1 font-display text-[2rem] leading-none">{callDate.day}</span>
                      <span className="mt-1 text-[14px] text-brand-contrast/85">{callDate.monthShort}</span>
                    </>
                  ) : (
                    <Phone width={26} height={26} />
                  )}
                </div>
                <div className="flex min-w-0 flex-col justify-center">
                  <p className="text-[20px] leading-snug font-bold text-brand">
                    {callDate
                      ? `We’ll call you on ${callDate.weekdayLong} ${callDate.day} ${callDate.monthLong}`
                      : "We’ll call you on the next free day"}
                  </p>
                  <p className="mt-1 text-[17px] text-ink">{timeLabel}</p>
                  <p className="mt-3 text-[15px] text-muted">
                    The call comes from <span className="tabular font-semibold whitespace-nowrap text-ink">{config.contact.phone}</span>.
                    Save it so you know it&rsquo;s us.
                  </p>
                </div>
              </div>
            ) : null}

            {/* Nothing is left to do, so no gold button: calling or emailing is optional. */}
            <p className="mt-10 text-[16.5px] font-bold text-ink">Need us sooner?</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <a
                href={`tel:${config.contact.phoneHref}`}
                onClick={() => pushEvent("click_to_call", { venue: config.id, location: "thank_you" })}
                className="tabular inline-flex h-14 items-center justify-center gap-2 rounded-full border border-ink/30 px-6 text-[17px] font-bold text-brand transition-colors hover:border-ink/60 sm:flex-1"
              >
                <Phone width={18} height={18} /> Call {config.contact.phone}
              </a>
              <a
                href={`mailto:${config.contact.email}`}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-ink/30 px-6 text-[17px] font-bold text-brand transition-colors hover:border-ink/60 sm:flex-1"
              >
                <Mail width={18} height={18} /> Email us
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-[16px]">
              <a
                href={config.venue.websiteUrl}
                className="inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline"
              >
                <ArrowLeft width={16} height={16} /> Back to {config.venue.name}
              </a>
              {result === null ? (
                <Link href="/" className="text-muted underline-offset-4 hover:underline">
                  Start an enquiry
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
