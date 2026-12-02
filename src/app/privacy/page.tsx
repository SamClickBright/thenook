import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { getClientConfig } from "@/clients";
import { Logo } from "@/components/Brand";
import { ArrowLeft } from "@/components/icons";

export function generateMetadata(): Metadata {
  const c = getClientConfig();
  return { title: `Privacy notice | ${c.venue.name}`, robots: { index: false, follow: true } };
}

/**
 * Plain-English privacy notice built from the client config, for venues that
 * don't have their own. The venue should review it; set
 * `venue.privacyPolicyUrl` to link to their own policy instead.
 */
export default function PrivacyPage() {
  const c = getClientConfig();
  const owner = c.venue.legalName ?? c.venue.name;
  // GTM is pasted straight into app/layout.tsx (once The Nook's container exists), so say it tracks.
  const tracking = true;
  // The pixel can live in GTM with its id only in META_PIXEL_ID, so check both.
  const capi = Boolean(
    (c.tracking.metaPixelId || process.env.META_PIXEL_ID) && c.tracking.capiSendHashedContact,
  );

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-line">
        <div className="mx-auto flex h-20 max-w-3xl items-center justify-between px-5 sm:px-8">
          <Logo config={c} variant="dark" className="h-12" />
          <Link href="/" className="inline-flex items-center gap-2 text-[15px] font-semibold text-brand hover:underline">
            <ArrowLeft width={16} height={16} /> Back to enquiry
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <h1 className="font-display text-[2.4rem] leading-tight font-medium tracking-[-0.02em] text-brand sm:text-[3rem]">
          Privacy notice
        </h1>
        <p className="mt-4 text-[17.5px] leading-relaxed text-muted">
          How {owner} uses the details you give us on this enquiry page.
        </p>

        <Section title="Who we are">
          {owner}
          {c.contact.address ? `, ${c.contact.address}` : ""}. You can contact us about your data at{" "}
          <a href={`mailto:${c.contact.email}`} className="font-semibold text-brand underline">
            {c.contact.email}
          </a>{" "}
          or on {c.contact.phone}.
        </Section>

        <Section title="What we collect">
          Your name, email address and phone number, and the details of your event: the type of event, guest
          numbers, date or timeframe, approximate budget and when you&rsquo;d like us to call.
        </Section>

        <Section title="Why we use it">
          To reply to your enquiry, call you at the time you chose, check availability and prepare a quote or
          package for your event. We rely on our legitimate interest in responding to enquiries you send us, and on
          taking steps at your request before a booking.
        </Section>

        <Section title="Who we share it with">
          We use trusted providers to run this page and manage enquiries: Vercel (website hosting) and HighLevel
          (our customer relationship system, where enquiries are stored).
          {tracking
            ? " We also use advertising and analytics tools from Google and Meta to understand how our adverts perform."
            : ""}
          {capi
            ? " When you send an enquiry, we share a scrambled (hashed) version of your email, phone number and name with Meta so it can match the enquiry to our adverts. Meta cannot read the original details from this."
            : ""}{" "}
          We never sell your information.
        </Section>

        {tracking ? (
          <Section title="Cookies">
            This page uses cookies and similar technologies from Google and Meta to measure visits and advertising.
            You can block or delete cookies in your browser settings.
          </Section>
        ) : null}

        <Section title="How long we keep it">
          We keep enquiry details only for as long as we need them to deal with your enquiry and any booking that
          follows, and to meet our legal and accounting obligations.
        </Section>

        <Section title="Your rights">
          You can ask to see the information we hold about you, correct it, delete it, or object to how we use it.
          Email{" "}
          <a href={`mailto:${c.contact.email}`} className="font-semibold text-brand underline">
            {c.contact.email}
          </a>
          .
          {c.venue.countryCode === "GB" ? (
            <>
              {" "}
              If you&rsquo;re unhappy with how we&rsquo;ve handled your data, you can complain to the Information
              Commissioner&rsquo;s Office at{" "}
              <a href="https://ico.org.uk" className="font-semibold text-brand underline" rel="noopener noreferrer">
                ico.org.uk
              </a>
              .
            </>
          ) : null}
        </Section>
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-[1.5rem] font-medium text-brand">{title}</h2>
      <p className="mt-3 text-[16.5px] leading-relaxed text-ink/85">{children}</p>
    </section>
  );
}
