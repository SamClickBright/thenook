"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import type { CallbackSlot, ClientConfig, FunnelStepId, ImageAsset } from "@/config/types";
import { cn, Headline, Logo } from "@/components/Brand";
import { Alert, ArrowLeft, Calendar, Lock, Phone, Spinner } from "@/components/icons";
import { qualify } from "@/lib/qualification";
import { normalisePhone, splitName, validateContact, type ContactErrors, type ContactInput } from "@/lib/contact";
import { addDays, daysBetween, formatParts, hourIn, isIsoDate, todayIn, upcomingCallbackDays } from "@/lib/dates";
import type { LeadRequest, LeadResponse } from "@/lib/lead";
import { metaEvent, pushEvent } from "@/lib/tracking";
import {
  captureAttribution,
  keys,
  PROGRESS_TTL_MS,
  readJson,
  removeKey,
  uuid,
  writeJson,
  type StoredResult,
} from "@/lib/storage";
import { DateChoice, ImageChoice, Thumbnail, TileChoice, type Modality } from "./Choices";
import { DesktopVisual, MobileHero } from "./Visual";

const STEPS = ["event", "guests", "date", "budget", "callback", "contact"] as const satisfies readonly FunnelStepId[];
type StepId = FunnelStepId;

interface Answers {
  eventType?: string;
  guests?: string;
  timeframe?: string;
  eventDate?: string;
  budget?: string;
  callbackDay?: string;
  callbackTime?: string;
}

interface Progress {
  answers: Answers;
  step: number;
  submissionId: string;
  startedAt: number;
  savedAt: number;
}

const AUTO_ADVANCE_MS = 360;

/** Steps where tapping an answer moves on by itself. */
const AUTO_STEPS: readonly StepId[] = ["event", "guests", "date", "budget"];

const FIELD_STEP: Partial<Record<keyof LeadRequest, number>> = {
  eventType: 0,
  guests: 1,
  timeframe: 2,
  eventDate: 2,
  budget: 3,
  callbackDay: 4,
  callbackTime: 4,
};

function defaultCopy(config: ClientConfig): Record<StepId, { title: string; subtitle: string }> {
  return {
    event: {
      title: "What are you celebrating?",
      subtitle: "Pick your occasion and we’ll tailor everything around it.",
    },
    guests: {
      title: "How many guests are you expecting?",
      subtitle: `A rough number is fine. We seat up to ${config.funnel.qualification.maxGuests}.`,
    },
    date: {
      title: "When are you planning it for?",
      subtitle: "Choose a rough timeframe, or pick your date if you already have one.",
    },
    budget: {
      title: "What’s your approximate total budget?",
      subtitle: "Food, drink and venue hire together. It helps us shape the right package.",
    },
    callback: {
      title: "When’s best for a quick call?",
      subtitle: "A member of our events team will call to check your date and talk through your plans.",
    },
    contact: {
      title: "Where should we reach you?",
      subtitle: "Last step. We’ll check availability and call you at the time you picked.",
    },
  };
}

export function Funnel({ config }: { config: ClientConfig }) {
  const f = config.funnel;
  const cc = config.venue.phoneCountryCode;
  const router = useRouter();
  const copy = { ...defaultCopy(config), ...f.stepCopy };

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [answers, setAnswers] = useState<Answers>({});
  const [contact, setContact] = useState<ContactInput>({ name: "", email: "", phone: "" });
  const [touched, setTouched] = useState<Partial<Record<keyof ContactInput, boolean>>>({});
  const [serverErrors, setServerErrors] = useState<ContactErrors>({});
  const [stepError, setStepError] = useState<{ step: number; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [clock, setClock] = useState<{ today: string; hour: number; callbackDays: string[] } | null>(null);
  // The answers so far rule the enquiry out (see `funnel.exit`): show the exit screen.
  const [exited, setExited] = useState(false);
  // An answer was tapped and the next question is about to slide in.
  const [advancing, setAdvancing] = useState(false);

  const session = useRef({ submissionId: "", startedAt: 0 });
  const stepRef = useRef(0);
  const answersRef = useRef<Answers>({});
  const baseStep = useRef(0);
  const modality = useRef<"pointer" | "keyboard">("pointer");
  const advanceTimer = useRef<number | undefined>(undefined);
  const focusOnStep = useRef(false);
  const arrivedAt = useRef(0);
  const viewTracked = useRef(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  /* ------------------------------ derived state ------------------------------ */

  const today = clock?.today ?? "";
  const dateValid =
    answers.timeframe === "exact"
      ? Boolean(answers.eventDate && isIsoDate(answers.eventDate) && today && daysBetween(today, answers.eventDate) >= 0)
      : Boolean(answers.timeframe);

  const stepValid = [
    Boolean(answers.eventType),
    Boolean(answers.guests),
    dateValid,
    Boolean(answers.budget),
    Boolean(answers.callbackDay && answers.callbackTime),
    true,
  ];

  const selectedEvent = f.eventTypes.find((e) => e.id === answers.eventType);
  const visualImage: ImageAsset = selectedEvent?.image ?? config.branding.heroImage;
  const eventImages = useMemo(() => f.eventTypes.flatMap((e) => (e.image ? [e.image] : [])), [f.eventTypes]);

  // A slot that has already ended today isn't offered for a call today.
  const slotOpen = (s: CallbackSlot, day = answers.callbackDay) =>
    !(clock && day === clock.today && s.until !== undefined && clock.hour >= s.until);
  const clientErrors = validateContact(contact, cc);
  const errorFor = (k: keyof ContactInput) => serverErrors[k] ?? (touched[k] ? clientErrors[k] : undefined);

  /* --------------------------------- effects --------------------------------- */

  // Restore progress after a refresh, start a session, capture UTMs. This has
  // to run after hydration (sessionStorage and the clock are browser-only), so
  // setting state here is intentional.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const now = new Date();
    const t = todayIn(config.venue.timezone, now);
    const saved = readJson<Progress>(keys.progress(config.id));
    let initial = 0;

    if (saved?.submissionId && Date.now() - saved.savedAt < PROGRESS_TTL_MS) {
      const a = sanitise(saved.answers, config, t);
      session.current = { submissionId: saved.submissionId, startedAt: saved.startedAt };
      initial = Math.min(saved.step, firstIncomplete(a, t));
      setAnswers(a);
      setStep(initial);
    } else {
      session.current = { submissionId: uuid(), startedAt: Date.now() };
    }

    setClock({
      today: t,
      hour: hourIn(config.venue.timezone, now),
      callbackDays: upcomingCallbackDays(config.venue.timezone, f.callback.weekdays, f.callback.daysToShow, now),
    });
    stepRef.current = initial;
    baseStep.current = initial;
    window.history.replaceState({ ...window.history.state, phf: initial }, "");
    captureAttribution();
    if (!viewTracked.current) {
      viewTracked.current = true;
      pushEvent("funnel_view", { venue: config.id, resumed_at_step: initial ? STEPS[initial] : undefined });
    }
  }, [config, f.callback.daysToShow, f.callback.weekdays]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Persist progress (option ids only, never contact details). `clock` is set
  // by the restore effect, so this skips the commit before restored state lands.
  useEffect(() => {
    answersRef.current = answers;
    if (!clock || !session.current.submissionId) return;
    writeJson(keys.progress(config.id), {
      answers,
      step,
      ...session.current,
      savedAt: Date.now(),
    } satisfies Progress);
  }, [answers, step, clock, config.id]);

  // The saved step is on screen now: show the questions (see the resume script in layout.tsx).
  useEffect(() => {
    if (clock) document.documentElement.removeAttribute("data-resuming");
  }, [clock]);

  // Browser back / forward moves between steps instead of leaving the page.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const target = e.state?.phf;
      if (typeof target !== "number") return;
      window.clearTimeout(advanceTimer.current);
      setDirection(target < stepRef.current ? "back" : "forward");
      stepRef.current = target;
      focusOnStep.current = true;
      setExited(false);
      setAdvancing(false);
      setStep(target);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Tap/click vs keyboard, so arrow keys don't auto-advance.
  useEffect(() => {
    const pointer = () => (modality.current = "pointer");
    const keyboard = () => (modality.current = "keyboard");
    window.addEventListener("pointerdown", pointer, true);
    window.addEventListener("keydown", keyboard, true);
    return () => {
      window.removeEventListener("pointerdown", pointer, true);
      window.removeEventListener("keydown", keyboard, true);
      window.clearTimeout(advanceTimer.current);
    };
  }, []);

  // Make sure a send error isn't hidden behind the sticky footer on phones.
  useEffect(() => {
    if (submitError) errorRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [submitError]);

  // Move focus to the new question so screen readers announce it.
  useEffect(() => {
    if (!focusOnStep.current) return;
    focusOnStep.current = false;
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
    if (STEPS[step] === "contact") router.prefetch("/thank-you");
  }, [step, exited, router]);

  /* -------------------------------- navigation ------------------------------- */

  function goTo(target: number) {
    window.clearTimeout(advanceTimer.current);
    setExited(false);
    setAdvancing(false);
    arrivedAt.current = now();
    setDirection(target < stepRef.current ? "back" : "forward");
    stepRef.current = target;
    focusOnStep.current = true;
    setStep(target);
  }

  function next() {
    const current = stepRef.current;
    setAdvancing(false);
    if (current >= STEPS.length - 1) return;
    const id = STEPS[current];
    const latest = answersRef.current;

    // Stop here if the answers so far already rule the enquiry out. The server
    // scores every submission again, so this is only about the visitor's time.
    if (f.exit) {
      const score = qualify(
        config,
        {
          eventType: latest.eventType ?? "",
          guests: latest.guests ?? "",
          budget: latest.budget ?? "",
          timeframe: latest.timeframe ?? "",
          eventDate: latest.eventDate,
        },
        todayIn(config.venue.timezone, new Date()),
      );
      if (score.outcome === "not_suitable") {
        pushEvent("funnel_exit", {
          venue: config.id,
          step_id: id,
          step_number: current + 1,
          answer: stepAnswer(id, latest),
          reasons: score.reasons.join(","),
        });
        focusOnStep.current = true;
        setDirection("forward");
        setExited(true);
        return;
      }
    }

    pushEvent("funnel_step_complete", {
      venue: config.id,
      step_id: id,
      step_number: current + 1,
      answer: stepAnswer(id, latest),
    });
    if (current === 0) metaEvent("FunnelStart", { content_name: latest.eventType }, { custom: true });
    window.history.pushState({ ...window.history.state, phf: current + 1 }, "");
    goTo(current + 1);
  }

  function back() {
    const current = stepRef.current;
    if (current === 0) return;
    if (current > baseStep.current) {
      window.history.back(); // popstate handler moves the step
    } else {
      window.history.replaceState({ ...window.history.state, phf: current - 1 }, "");
      baseStep.current = current - 1;
      goTo(current - 1);
    }
  }

  function pick<K extends keyof Answers>(field: K, value: Answers[K], advance: boolean, extra?: Partial<Answers>) {
    setAnswers((a) => ({ ...a, ...extra, [field]: value }));
    setStepError(null);
    setExited(false);
    if (advance) {
      window.clearTimeout(advanceTimer.current);
      setAdvancing(true);
      // Let the selection animation land before moving on.
      advanceTimer.current = window.setTimeout(next, AUTO_ADVANCE_MS);
    }
  }

  function pickCallbackDay(day: string) {
    // Today can rule out the slot already picked (e.g. Morning, after midday).
    const closed = f.callback.slots.some((s) => s.id === answers.callbackTime && !slotOpen(s, day));
    pick("callbackDay", day, false, closed ? { callbackTime: undefined } : undefined);
    // The time picker sits below the days, under the sticky footer on phones.
    reveal("callback-time");
  }

  /* -------------------------------- submission ------------------------------- */

  async function submit(e?: FormEvent) {
    e?.preventDefault();
    // A fast double-tap on "Continue" lands on this button; ignore it.
    if (submitting || elapsedSince(arrivedAt.current) < 700) return;

    setTouched({ name: true, email: true, phone: true });
    setServerErrors({});
    setSubmitError(null);

    const errors = validateContact(contact, cc);
    const firstBad = (["name", "email", "phone"] as const).find((k) => errors[k]);
    if (firstBad) {
      ({ name: nameRef, email: emailRef, phone: phoneRef })[firstBad].current?.focus();
      return;
    }

    setSubmitting(true);
    const body: LeadRequest = {
      submissionId: session.current.submissionId,
      elapsedMs: elapsedSince(session.current.startedAt),
      eventType: answers.eventType!,
      guests: answers.guests!,
      timeframe: answers.timeframe!,
      eventDate: answers.timeframe === "exact" ? answers.eventDate : undefined,
      budget: answers.budget!,
      callbackDay: answers.callbackDay!,
      callbackTime: answers.callbackTime!,
      name: contact.name.trim(),
      email: contact.email.trim(),
      phone: normalisePhone(contact.phone, cc) ?? contact.phone.trim(),
      website: honeypotRef.current?.value || undefined,
      attribution: captureAttribution(),
    };

    let leaving = false;
    const fallback = `Sorry, something went wrong. Please try again, or call us on ${config.contact.phone}.`;

    try {
      for (let attempt = 0; attempt < 4; attempt++) {
        const res = await fetch("/api/lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(35_000) : undefined,
        });
        const data = (await res.json().catch(() => null)) as LeadResponse | null;

        if (data?.ok) {
          const result: StoredResult = {
            outcome: data.outcome,
            eventId: data.eventId,
            conversion: data.conversion,
            firstName: splitName(contact.name).first,
            eventType: body.eventType,
            guests: body.guests,
            budget: body.budget,
            timeframe: body.timeframe === "exact" && body.eventDate ? body.eventDate : body.timeframe,
            callbackDay: body.callbackDay,
            callbackTime: body.callbackTime,
            tracked: false,
          };
          writeJson(keys.result(config.id), result);
          removeKey(keys.progress(config.id));
          leaving = true;
          router.push("/thank-you");
          return;
        }

        if (data && !data.ok && data.error === "in_progress") {
          await new Promise((r) => setTimeout(r, 2_000));
          continue;
        }

        pushEvent("funnel_submit_error", { venue: config.id, error_type: data?.ok === false ? data.error : `http_${res.status}` });

        if (data && !data.ok && data.error === "validation" && data.fieldErrors) {
          const fe = data.fieldErrors;
          setServerErrors({ name: fe.name, email: fe.email, phone: fe.phone });
          const earlier = (Object.keys(fe) as (keyof LeadRequest)[])
            .map((k) => FIELD_STEP[k])
            .filter((s): s is number => s !== undefined)
            .sort((a, b) => a - b)[0];
          if (earlier !== undefined) {
            const field = (Object.keys(fe) as (keyof LeadRequest)[]).find((k) => FIELD_STEP[k] === earlier)!;
            setStepError({ step: earlier, message: fe[field] ?? data.message });
            window.history.replaceState({ ...window.history.state, phf: earlier }, "");
            baseStep.current = Math.min(baseStep.current, earlier);
            goTo(earlier);
          }
        } else {
          setSubmitError(data && !data.ok ? data.message : fallback);
        }
        return;
      }
      setSubmitError(fallback);
    } catch {
      pushEvent("funnel_submit_error", { venue: config.id, error_type: "network" });
      setSubmitError(
        `We couldn’t connect. Please check your signal and try again, or call us on ${config.contact.phone}.`,
      );
    } finally {
      if (!leaving) setSubmitting(false);
    }
  }

  /* --------------------------------- render ---------------------------------- */

  const id = STEPS[step];
  const isContact = id === "contact";
  const canContinue = stepValid[step];
  const choiceBase = { modality: modality as Modality };

  let content: ReactNode = null;

  if (id === "event" && f.eventLayout === "rows") {
    content = (
      <fieldset>
        <legend className="sr-only">{copy.event.title}</legend>
        <div className="grid gap-3">
          {f.eventTypes.map((e) => (
            <TileChoice
              key={e.id}
              {...choiceBase}
              compact={!e.image}
              name="eventType"
              value={e.id}
              checked={answers.eventType === e.id}
              label={e.label}
              description={e.description}
              leading={e.image ? <Thumbnail image={e.image} /> : undefined}
              onPick={(v, adv) => pick("eventType", v, adv)}
            />
          ))}
        </div>
      </fieldset>
    );
  } else if (id === "event") {
    const withImages = f.eventTypes.filter((e) => e.image);
    const plain = f.eventTypes.filter((e) => !e.image);
    content = (
      <fieldset>
        <legend className="sr-only">{copy.event.title}</legend>
        {/* Three across on wide screens only when the cards fill whole rows. */}
        <div
          className={cn(
            "grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4",
            withImages.length % 3 === 0 && "xl:grid-cols-3",
          )}
        >
          {withImages.map((e, i) => (
            <ImageChoice
              key={e.id}
              eager={i < 4}
              {...choiceBase}
              name="eventType"
              value={e.id}
              checked={answers.eventType === e.id}
              label={e.label}
              description={e.description}
              image={e.image!}
              sizes={
                withImages.length % 3 === 0
                  ? "(min-width: 1280px) 190px, (min-width: 1024px) 260px, (min-width: 640px) 290px, 50vw"
                  : "(min-width: 640px) 290px, 50vw"
              }
              onPick={(v, adv) => pick("eventType", v, adv)}
            />
          ))}
        </div>
        {plain.length ? (
          <div className="mt-5 grid gap-3">
            {plain.map((e) => (
              <TileChoice
                key={e.id}
                {...choiceBase}
                compact
                name="eventType"
                value={e.id}
                checked={answers.eventType === e.id}
                label={e.label}
                description={e.description}
                onPick={(v, adv) => pick("eventType", v, adv)}
              />
            ))}
          </div>
        ) : null}
      </fieldset>
    );
  }

  if (id === "guests" || id === "budget") {
    const field = id === "guests" ? "guests" : "budget";
    const options = id === "guests" ? f.guestRanges : f.budgetRanges;
    content = (
      <fieldset>
        <legend className="sr-only">{copy[id].title}</legend>
        <div className="grid gap-3">
          {options.map((o) => (
            <TileChoice
              key={o.id}
              {...choiceBase}
              name={field}
              value={o.id}
              checked={answers[field] === o.id}
              label={id === "guests" ? `${o.label} guests` : o.label}
              description={o.description}
              onPick={(v, adv) => pick(field, v, adv)}
            />
          ))}
        </div>
      </fieldset>
    );
  }

  if (id === "date") {
    const exact = answers.timeframe === "exact";
    const dateError =
      exact && answers.eventDate && today && isIsoDate(answers.eventDate) && daysBetween(today, answers.eventDate) < 0
        ? "That date has already passed."
        : undefined;
    content = (
      <fieldset>
        <legend className="sr-only">{copy.date.title}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {/* First, because "check availability" means a date: people with one are the best leads. */}
          {f.allowExactDate ? (
            <div className="sm:col-span-2">
              <TileChoice
                {...choiceBase}
                compact
                name="timeframe"
                value="exact"
                checked={exact}
                label="I have a date"
                description="Pick it on the calendar"
                leading={<Calendar className="shrink-0 text-brand" />}
                onPick={(v) => {
                  pick("timeframe", v, false);
                  reveal("event-date");
                }}
              />
              {exact ? (
                <div className="mt-3 animate-fade rounded-2xl border border-action bg-surface p-4 sm:p-5">
                  <label htmlFor="event-date" className="block text-[16px] font-bold text-brand">
                    Your event date
                  </label>
                  <input
                    id="event-date"
                    type="date"
                    autoFocus
                    min={today || undefined}
                    max={today ? addDays(today, 365 * 4) : undefined}
                    value={answers.eventDate ?? ""}
                    onChange={(e) => pick("eventDate", e.target.value || undefined, false)}
                    aria-invalid={Boolean(dateError)}
                    aria-describedby={dateError ? "event-date-error" : undefined}
                    className="mt-2 block h-14 w-full appearance-none rounded-xl border border-ink/50 bg-canvas px-4 text-[16px] text-ink outline-none focus:border-action focus:ring-4 focus:ring-action/20"
                  />
                  {dateError ? <FieldError id="event-date-error">{dateError}</FieldError> : null}
                </div>
              ) : null}
            </div>
          ) : null}
          {f.timeframes.map((t) => (
            <TileChoice
              key={t.id}
              {...choiceBase}
              compact
              name="timeframe"
              value={t.id}
              checked={answers.timeframe === t.id}
              label={t.label}
              description={t.description}
              onPick={(v, adv) => pick("timeframe", v, adv, { eventDate: undefined })}
            />
          ))}
        </div>
      </fieldset>
    );
  }

  if (id === "callback") {
    const days = clock?.callbackDays ?? [];
    const slots = f.callback.slots.filter((s) => slotOpen(s));
    content = (
      <div className="space-y-8">
        <fieldset>
          <legend className="mb-3 text-[18px] font-bold text-brand">Pick a day</legend>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {days.map((d) => {
              const parts = formatParts(d);
              const offset = today ? daysBetween(today, d) : -1;
              const top = offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : parts.weekdayShort;
              return (
                <DateChoice
                  key={d}
                  {...choiceBase}
                  name="callbackDay"
                  value={d}
                  checked={answers.callbackDay === d}
                  top={top}
                  main={parts.day}
                  bottom={parts.monthShort}
                  onPick={pickCallbackDay}
                />
              );
            })}
          </div>
          <DateChoice
            {...choiceBase}
            wide
            name="callbackDay"
            value="any"
            checked={answers.callbackDay === "any"}
            top=""
            main="Any day"
            bottom="We’ll call on the next free day"
            className="mt-2.5 w-full"
            onPick={pickCallbackDay}
          />
        </fieldset>
        <fieldset id="callback-time" className="scroll-mt-24">
          <legend className="mb-3 text-[18px] font-bold text-brand">Pick a time</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {slots.map((s) => (
              <TileChoice
                key={s.id}
                {...choiceBase}
                compact
                name="callbackTime"
                value={s.id}
                checked={answers.callbackTime === s.id}
                label={s.label}
                description={s.description}
                onPick={(v) => pick("callbackTime", v, false)}
              />
            ))}
            {/* Full width when it would otherwise sit alone in half a row. */}
            <div className={slots.length % 2 === 0 ? "col-span-2" : undefined}>
              <TileChoice
                {...choiceBase}
                compact
                name="callbackTime"
                value="any"
                checked={answers.callbackTime === "any"}
                label="Any time"
                description="We’ll call when we can"
                onPick={(v) => pick("callbackTime", v, false)}
              />
            </div>
          </div>
        </fieldset>
      </div>
    );
  }

  if (isContact) {
    content = (
      <form id="contact-form" noValidate onSubmit={submit} className="space-y-5">
        <Summary config={config} answers={answers} />
        <Field
          id="name"
          label="Your name"
          inputRef={nameRef}
          autoComplete="name"
          value={contact.name}
          error={errorFor("name")}
          onChange={(v) => {
            setContact((c) => ({ ...c, name: v }));
            setServerErrors((s) => ({ ...s, name: undefined }));
          }}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
        />
        <Field
          id="email"
          label="Email address"
          type="email"
          inputMode="email"
          autoComplete="email"
          inputRef={emailRef}
          value={contact.email}
          error={errorFor("email")}
          onChange={(v) => {
            setContact((c) => ({ ...c, email: v }));
            setServerErrors((s) => ({ ...s, email: undefined }));
          }}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
        />
        <Field
          id="phone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          inputRef={phoneRef}
          value={contact.phone}
          error={errorFor("phone")}
          hint="So we can call you at your chosen time."
          onChange={(v) => {
            setContact((c) => ({ ...c, phone: v }));
            setServerErrors((s) => ({ ...s, phone: undefined }));
          }}
          onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
        />

        {/* Honeypot: hidden from people and assistive tech. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {submitError ? (
          <div
            ref={errorRef}
            role="alert"
            className="flex gap-3 rounded-2xl border border-danger/50 bg-[color-mix(in_srgb,var(--c-danger)_10%,var(--c-surface))] p-4 text-[16px] text-brand"
          >
            <Alert className="mt-0.5 shrink-0" />
            <div>
              <p>{submitError}</p>
              <a
                href={`tel:${config.contact.phoneHref}`}
                className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"
              >
                <Phone width={16} height={16} /> {config.contact.phone}
              </a>
            </div>
          </div>
        ) : null}

        <p className="flex gap-2 text-[15px] leading-relaxed text-muted">
          <Lock width={15} height={15} className="mt-0.5 shrink-0" />
          <span>
            We only use your details to reply to your enquiry. See our{" "}
            <a
              href={config.venue.privacyPolicyUrl ?? "/privacy"}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-ink"
            >
              privacy policy
            </a>
            .
          </span>
        </p>
      </form>
    );
  }

  const heading = copy[id];
  const exit = exited ? f.exit : undefined;

  // The gold button only appears when it does something. Until then a hint
  // says what to do, so a dead button never sits under the thumb.
  const showButton = isContact || (canContinue && !advancing);
  let hint = "";
  if (!showButton && !advancing) {
    if (id === "callback") {
      hint = answers.callbackDay
        ? "Pick a time to carry on"
        : answers.callbackTime
          ? "Pick a day to carry on"
          : "Pick a day and a time to carry on";
    } else if (id === "date" && answers.timeframe === "exact") {
      hint = "Choose your date to carry on";
    } else if (AUTO_STEPS.includes(id)) {
      hint = "Tap an answer to carry on";
    }
  }

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <DesktopVisual config={config} image={visualImage} upcoming={eventImages} />

      {/* overflow-x-clip (not hidden) keeps the sticky header/footer working.
          data-progress tells the sticky bar how far the visitor has got. */}
      <main
        id="enquire"
        data-progress={exited ? 0 : step}
        data-steps={STEPS.length}
        className="relative flex min-h-dvh flex-col overflow-x-clip"
      >
        <MobileHeader config={config} />

        <header className="hidden items-center justify-end px-14 pt-9 lg:flex xl:px-20">
          <a
            href={`tel:${config.contact.phoneHref}`}
            onClick={() => pushEvent("click_to_call", { venue: config.id, location: "header" })}
            className="tabular inline-flex items-center gap-2 text-[16px] font-bold text-brand underline-offset-4 hover:underline"
          >
            <Phone width={17} height={17} /> {config.contact.phone}
          </a>
        </header>

        <div className="resume-hide">
          {step === 0 ? (
            <MobileHero config={config} />
          ) : (
            // Phones only show the headline on question 1; keep a page heading for screen readers.
            <h1 className="sr-only lg:hidden">
              <Headline text={config.branding.headline} />
            </h1>
          )}
        </div>

        <div className="resume-hide relative flex flex-1 flex-col px-5 pt-6 sm:px-8 lg:justify-center lg:px-14 lg:pt-4 lg:pb-12 xl:px-20">
          <div className="mx-auto flex w-full max-w-[600px] flex-1 flex-col lg:flex-none">
            {exit ? (
              <ExitScreen
                config={config}
                exit={exit}
                headingRef={headingRef}
                onChange={() => {
                  setExited(false);
                  focusOnStep.current = true;
                  setDirection("back");
                }}
              />
            ) : (
            <>
            <div className="flex items-center gap-4">
              <p className="tabular shrink-0 text-[15.5px] font-bold text-brand">
                Question {step + 1} <span className="font-medium text-muted">of {STEPS.length}</span>
              </p>
              <ProgressBar current={step} total={STEPS.length} currentDone={canContinue && !isContact} />
            </div>

            <div key={step} className={direction === "forward" ? "animate-step-in" : "animate-step-back"}>
              <div className="mt-5 mb-6 sm:mt-7 sm:mb-8">
                <h2
                  ref={headingRef}
                  tabIndex={-1}
                  className="font-display text-[2.05rem] leading-[1.05] font-medium tracking-[-0.02em] text-brand text-balance outline-none sm:text-[2.9rem]"
                >
                  {heading.title}
                </h2>
                <p className="mt-3 max-w-lg text-[17.5px] leading-relaxed text-ink text-pretty sm:text-[18.5px]">
                  {heading.subtitle}
                </p>
                {stepError?.step === step ? (
                  <div role="alert" className="mt-4">
                    <FieldError id="step-error">{stepError.message}</FieldError>
                  </div>
                ) : null}
              </div>

              {content}
            </div>

            {step === 0 && !showButton ? (
              // Question 1 moves on as soon as an answer is tapped: no footer needed.
              <div aria-hidden className="mt-auto pb-8 lg:pb-0" />
            ) : (
            <footer className="pb-safe sticky bottom-0 z-20 -mx-5 mt-auto border-t border-line bg-canvas/92 px-5 pt-3 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:static lg:mx-0 lg:mt-9 lg:border-0 lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0 lg:backdrop-blur-none">
              <div className="mt-4 flex items-center gap-3 lg:mt-0">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={back}
                    disabled={submitting}
                    className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-transparent px-5 text-[16.5px] font-bold text-brand transition-colors hover:border-ink/50 disabled:opacity-50"
                  >
                    <ArrowLeft />
                    <span className="sr-only sm:not-sr-only">Back</span>
                  </button>
                ) : null}

                {showButton ? (
                  <button
                    type={isContact ? "submit" : "button"}
                    form={isContact ? "contact-form" : undefined}
                    onClick={isContact ? undefined : next}
                    disabled={submitting}
                    className="btn-primary inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-full px-6 text-[18px] font-bold transition-colors disabled:cursor-wait"
                  >
                    {submitting ? (
                      <>
                        <Spinner /> Sending…
                      </>
                    ) : (
                      <>{isContact ? "Check availability" : "Continue"}</>
                    )}
                  </button>
                ) : (
                  <p className="flex h-14 min-w-0 flex-1 items-center pl-1 text-[16.5px] leading-snug font-medium text-muted">
                    {hint}
                  </p>
                )}
              </div>
            </footer>
            )}
            </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ----------------------------------- parts ----------------------------------- */

/** Shown instead of the next question when the answers rule the enquiry out. */
function ExitScreen({
  config,
  exit,
  headingRef,
  onChange,
}: {
  config: ClientConfig;
  exit: NonNullable<ClientConfig["funnel"]["exit"]>;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onChange: () => void;
}) {
  const [main, ...rest] = exit.actions;
  return (
    <div className="animate-step-in pt-2 pb-10 lg:pb-0">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-[2.05rem] leading-[1.05] font-medium tracking-[-0.02em] text-brand text-balance outline-none sm:text-[2.9rem]"
      >
        {exit.headline}
      </h2>
      <p className="mt-4 max-w-[52ch] text-[17.5px] leading-relaxed text-ink text-pretty sm:text-[18.5px]">{exit.body}</p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {main ? (
          <a
            href={main.href}
            onClick={() => pushEvent("exit_action", { venue: config.id, action: main.label })}
            className="btn-primary inline-flex h-14 items-center justify-center rounded-full px-7 text-[18px] font-bold transition-colors"
          >
            {main.label}
          </a>
        ) : null}
        {rest.map((a) => (
          <a
            key={a.href}
            href={a.href}
            onClick={() => pushEvent("exit_action", { venue: config.id, action: a.label })}
            className="inline-flex h-14 items-center justify-center rounded-full border border-line px-7 text-[17px] font-bold text-brand transition-colors hover:border-ink/50"
          >
            {a.label}
          </a>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6 text-[16.5px]">
        <button
          type="button"
          onClick={onChange}
          className="inline-flex items-center gap-2 font-bold text-brand underline-offset-4 hover:underline"
        >
          <ArrowLeft width={17} height={17} /> Change my answer
        </button>
        <a
          href={`tel:${config.contact.phoneHref}`}
          onClick={() => pushEvent("click_to_call", { venue: config.id, location: "exit" })}
          className="tabular inline-flex items-center gap-2 text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          <Phone width={16} height={16} /> Or call {config.contact.phone}
        </a>
      </div>
    </div>
  );
}

function MobileHeader({ config }: { config: ClientConfig }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-canvas/92 px-5 pt-[env(safe-area-inset-top)] backdrop-blur-xl sm:px-8 lg:hidden">
      <a href={config.venue.websiteUrl} aria-label={`${config.venue.name} website`}>
        <Logo config={config} variant="dark" className="h-[52px]" preload />
      </a>
      <a
        href={`tel:${config.contact.phoneHref}`}
        onClick={() => pushEvent("click_to_call", { venue: config.id, location: "mobile_header" })}
        className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-[15.5px] font-bold whitespace-nowrap text-brand"
      >
        <Phone width={16} height={16} />
        Call us
      </a>
    </header>
  );
}

function ProgressBar({ current, total, currentDone }: { current: number; total: number; currentDone: boolean }) {
  return (
    <div
      role="progressbar"
      aria-label="Enquiry progress"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current + 1}
      aria-valuetext={`Question ${current + 1} of ${total}`}
      className="flex flex-1 gap-1.5"
    >
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
          <span
            className="block h-full origin-left rounded-full bg-action transition-transform duration-700 ease-out-soft"
            style={{ transform: `scaleX(${i < current ? 1 : i === current ? (currentDone ? 1 : 0.4) : 0})` }}
          />
        </span>
      ))}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-[15px] font-bold text-danger">
      <Alert width={16} height={16} className="mt-0.5 shrink-0" />
      {children}
    </p>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  inputRef,
  type = "text",
  inputMode,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  error?: string;
  hint?: string;
  inputRef: RefObject<HTMLInputElement | null>;
  type?: string;
  inputMode?: "text" | "email" | "tel";
  autoComplete: string;
}) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="block text-[16px] font-bold text-brand">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        name={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        autoCapitalize={id === "name" ? "words" : "off"}
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint={id === "phone" ? "send" : "next"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          "mt-2 block h-14 w-full rounded-xl border bg-surface px-4 text-[17px] text-brand transition-[border-color,box-shadow] outline-none focus:border-action focus:ring-4 focus:ring-action/20",
          error ? "border-danger/60" : "border-ink/50",
        )}
      />
      {error ? (
        <FieldError id={`${id}-error`}>{error}</FieldError>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[15px] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function Summary({ config, answers }: { config: ClientConfig; answers: Answers }) {
  const f = config.funnel;
  const items = [
    f.eventTypes.find((e) => e.id === answers.eventType)?.label,
    (() => {
      const g = f.guestRanges.find((x) => x.id === answers.guests);
      return g ? `${g.label} guests` : undefined;
    })(),
    answers.timeframe === "exact" && answers.eventDate
      ? (() => {
          const p = formatParts(answers.eventDate);
          return `${p.weekdayShort} ${p.dayMonth}`;
        })()
      : f.timeframes.find((t) => t.id === answers.timeframe)?.label,
    f.budgetRanges.find((b) => b.id === answers.budget)?.label,
  ].filter(Boolean) as string[];

  const slot = f.callback.slots.find((s) => s.id === answers.callbackTime);
  const day =
    answers.callbackDay === "any"
      ? "on the next free day"
      : answers.callbackDay && isIsoDate(answers.callbackDay)
        ? (() => {
            const p = formatParts(answers.callbackDay);
            return `on ${p.weekdayShort} ${p.dayMonth}`;
          })()
        : null;
  const time = slot ? (
    <>
      {slot.label.toLowerCase()} <span className="whitespace-nowrap">({slot.description})</span>
    </>
  ) : answers.callbackTime === "any" ? (
    "any time"
  ) : null;

  // A plain recap, not chips: chips look tappable, and these aren't.
  // inline-block keeps each answer on one line where it fits ("Fri 22 Jan", not "Fri / 22 Jan").
  return (
    <div className="space-y-1.5 border-l-2 border-line pl-4 text-[16px] leading-relaxed">
      <p className="text-ink">
        <span className="sr-only">Your answers: </span>
        {items.map((item, i) => (
          <span key={item}>
            {i > 0 ? ", " : null}
            <span className="inline-block">{item}</span>
          </span>
        ))}
      </p>
      {day && time ? (
        <p className="flex items-start gap-2 font-bold text-brand">
          <Phone width={16} height={16} className="mt-[0.3em] shrink-0" />
          <span>
            We&rsquo;ll call you <span className="whitespace-nowrap">{day}</span>, {time}
          </span>
        </p>
      ) : null}
    </div>
  );
}

/* ---------------------------------- helpers ---------------------------------- */

function now() {
  return Date.now();
}

function elapsedSince(start: number) {
  return Math.max(0, Date.now() - start);
}

/**
 * Scroll a field into view when it's off screen or hidden under the sticky
 * footer (phones), e.g. the time picker after a day is picked.
 */
function reveal(id: string) {
  window.setTimeout(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const footer = document.querySelector("#enquire footer");
    const bottom = Math.min(footer?.getBoundingClientRect().top ?? Infinity, window.innerHeight);
    const r = el.getBoundingClientRect();
    if (r.top >= 72 && r.bottom <= bottom) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }, 80);
}

function stepAnswer(id: StepId, a: Answers): string | undefined {
  switch (id) {
    case "event":
      return a.eventType;
    case "guests":
      return a.guests;
    case "date":
      return a.timeframe;
    case "budget":
      return a.budget;
    case "callback":
      return a.callbackTime;
    default:
      return undefined;
  }
}

/** Drop saved answers that no longer match the config (e.g. options were renamed). */
function sanitise(a: Answers, config: ClientConfig, today: string): Answers {
  const f = config.funnel;
  const has = (list: { id: string }[], v?: string) => (v && list.some((o) => o.id === v) ? v : undefined);
  const exact = a.timeframe === "exact" && f.allowExactDate;
  const callbackDayOk =
    a.callbackDay === "any" || (a.callbackDay && isIsoDate(a.callbackDay) && daysBetween(today, a.callbackDay) >= 0);
  return {
    eventType: has(f.eventTypes, a.eventType),
    guests: has(f.guestRanges, a.guests),
    budget: has(f.budgetRanges, a.budget),
    timeframe: exact ? "exact" : has(f.timeframes, a.timeframe),
    eventDate: exact && a.eventDate && isIsoDate(a.eventDate) ? a.eventDate : undefined,
    callbackDay: callbackDayOk ? a.callbackDay : undefined,
    callbackTime: a.callbackTime === "any" ? "any" : has(f.callback.slots, a.callbackTime),
  };
}

function firstIncomplete(a: Answers, today: string): number {
  if (!a.eventType) return 0;
  if (!a.guests) return 1;
  if (!a.timeframe || (a.timeframe === "exact" && (!a.eventDate || daysBetween(today, a.eventDate) < 0))) return 2;
  if (!a.budget) return 3;
  if (!a.callbackDay || !a.callbackTime) return 4;
  return 5;
}
