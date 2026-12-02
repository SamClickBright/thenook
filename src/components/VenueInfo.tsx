import Image from "next/image";
import type { ClientConfig } from "@/config/types";
import { Arch } from "./Arch";
import { Logo } from "./Brand";
import { ICONS } from "./Mark";
import { PackageTabs } from "./Packages";
import { BackToFunnel, CallLink } from "./VenueActions";
import { Facebook, Instagram, Mail, MapPin, Phone, Plus, Users } from "./icons";

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const h2 = "font-display text-[2.15rem] leading-[1.06] font-medium tracking-[-0.02em] text-balance sm:text-[2.9rem]";

/**
 * Venue information below the funnel, in the order a planner asks: which
 * space fits and what it costs, what's included, food and drink, what the
 * night looks like, extras, FAQs, then how booking works (in the closing call
 * to action) and where to find us.
 * All content comes from `config.landing`; each block renders only if it's
 * configured.
 */
export function VenueInfo({ config }: { config: ClientConfig }) {
  const l = config.landing ?? {};
  const c = config.contact;
  const venue = config.id;
  const arch = (config.theme.frame ?? "arch") === "arch";

  return (
    <>
      {l.stats?.length ? (
        <section aria-label={`${config.venue.name} in numbers`} className="border-t border-line bg-surface">
          <dl className={`${wrap} grid grid-cols-2 lg:grid-cols-4`}>
            {l.stats.map((st, i) => (
              <div
                key={st.label}
                className={`flex flex-col gap-1 py-6 lg:items-center lg:py-8 ${i % 2 === 1 ? "pl-5 lg:pl-0" : ""} ${
                  i > 1 ? "border-t border-line lg:border-t-0" : ""
                } ${i > 0 ? "lg:border-l lg:border-line" : ""}`}
              >
                <dt className="order-2 text-[15.5px] leading-snug text-muted sm:text-[16.5px]">{st.label}</dt>
                <dd className="tabular order-1 font-display text-[2.3rem] leading-none text-brand sm:text-[2.8rem]">
                  {st.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {l.badges?.length ? (
        <section aria-label="Key facts" className="border-t border-line bg-surface">
          <ul className={`${wrap} grid grid-cols-2 lg:grid-cols-4`}>
            {l.badges.map((b, i) => {
              const Icon = ICONS[b.icon];
              return (
                <li
                  key={b.label}
                  className={`flex items-center gap-3 py-5 text-[15.5px] font-semibold text-ink sm:text-[16.5px] lg:justify-center lg:py-6 ${
                    i % 2 === 1 ? "pl-4 lg:pl-0" : ""
                  } ${i > 0 ? "lg:border-l lg:border-line" : ""}`}
                >
                  <Icon width={22} height={22} className="shrink-0 text-accent" />
                  {b.label}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {l.spaces?.items.length ? (
        <section id="spaces" className="border-t border-line bg-surface py-16 sm:py-24">
          <div className={wrap}>
            <div className="max-w-2xl">
              <h2 className={`${h2} text-brand`}>{l.spaces.title}</h2>
              {l.spaces.intro ? (
                <p className="mt-4 text-[18.5px] leading-relaxed text-ink text-pretty">{l.spaces.intro}</p>
              ) : null}
            </div>
            <ul
              className={`mt-12 grid gap-5 md:grid-cols-2 xl:gap-6 ${l.spaces.items.length === 3 ? "lg:grid-cols-3" : ""}`}
            >
              {l.spaces.items.map((sp, i) => (
                <li key={sp.name} className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-canvas">
                  <div className="relative aspect-[16/9] w-full">
                    <Image
                      src={sp.image.src}
                      alt={sp.image.alt}
                      fill
                      sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
                      loading={i < 2 ? "eager" : "lazy"}
                      style={sp.image.position ? { objectPosition: sp.image.position } : undefined}
                      className="object-cover"
                    />
                    <p className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-canvas/88 px-3.5 py-2 text-[15.5px] font-bold text-brand backdrop-blur-md">
                      <Users width={17} height={17} />
                      {sp.capacity}
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col px-6 pt-6 pb-7 sm:px-8">
                    <h3 className="font-display text-[2rem] leading-tight text-brand">{sp.name}</h3>
                    <p className="mt-2 text-[17px] leading-relaxed text-ink text-pretty">{sp.description}</p>
                    {sp.features?.length ? (
                      <p className="mt-3 text-[16px] leading-relaxed text-muted">{sp.features.join(", ")}</p>
                    ) : null}
                    {sp.prices?.length || sp.priceNote ? (
                      <div className="mt-auto pt-7">
                        {sp.prices?.length ? (
                          <>
                            <p className="text-[15.5px] font-bold text-muted">{sp.pricesLabel ?? "Minimum spend"}</p>
                            <dl className="mt-2 border-t border-line">
                              {sp.prices.map((pr) => (
                                <div key={pr.when} className="flex items-baseline gap-3 border-b border-line py-3">
                                  <dt className="shrink-0 text-[17.5px] font-bold text-brand">{pr.when}</dt>
                                  <span aria-hidden className="leader text-muted" />
                                  <dd className="shrink-0 text-right">
                                    <span className="tabular font-display text-[1.65rem] leading-none text-brand">{pr.price}</span>
                                    {pr.per ? <span className="mt-1 block text-[15px] text-muted sm:mt-0 sm:ml-2 sm:inline">{pr.per}</span> : null}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          </>
                        ) : null}
                        {sp.priceNote ? (
                          <p className={`border-line text-[16.5px] leading-relaxed text-ink ${sp.prices?.length ? "pt-3" : "border-t pt-4"}`}>
                            {sp.priceNote}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
            {l.spaces.note ? (
              <p className="mt-8 max-w-[70ch] text-[16px] leading-relaxed text-muted">{l.spaces.note}</p>
            ) : null}
          </div>
        </section>
      ) : null}

      {l.about ? (
        <section className="bg-canvas py-16 sm:py-24">
          {/* An arch sits on the text's baseline; a plain photo centres on it, so no empty block above. */}
          <div
            className={`${wrap} grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 ${arch ? "items-end" : "lg:items-center"}`}
          >
            {arch ? (
              <Arch className="mx-auto aspect-[4/5] w-full max-w-[380px] lg:mx-0 lg:max-w-none">
                <Image
                  src={l.about.image.src}
                  alt={l.about.image.alt}
                  fill
                  sizes="(min-width: 1024px) 420px, 380px"
                  style={l.about.image.position ? { objectPosition: l.about.image.position } : undefined}
                  className="object-cover"
                />
              </Arch>
            ) : (
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[460px] overflow-hidden rounded-[20px] bg-surface lg:mx-0 lg:max-w-none">
                <Image
                  src={l.about.image.src}
                  alt={l.about.image.alt}
                  fill
                  sizes="(min-width: 1024px) 460px, (min-width: 500px) 460px, 100vw"
                  style={l.about.image.position ? { objectPosition: l.about.image.position } : undefined}
                  className="object-cover"
                />
              </div>
            )}
            <div className="pb-2">
              <h2 className={`${h2} text-brand`}>{l.about.title}</h2>
              <p className="mt-5 max-w-[60ch] text-[18.5px] leading-relaxed text-ink text-pretty">{l.about.body}</p>
              <dl className="mt-10 grid gap-x-10 sm:grid-cols-2">
                {l.about.features.map((feat) => (
                  <div key={feat.title} className="border-t border-line py-5">
                    <dt className="text-[19px] font-bold text-brand">{feat.title}</dt>
                    <dd className="mt-1.5 text-[17px] leading-relaxed text-ink">{feat.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      ) : null}

      {l.reviews?.items.length ? (
        <section aria-labelledby="reviews-title" className="border-t border-line bg-surface py-16 sm:py-24">
          <div className={wrap}>
            <h2 id="reviews-title" className={`${h2} text-brand`}>
              {l.reviews.title}
            </h2>
            {/* The first quote leads; the rest sit beside it, smaller, so it reads as one voice then a chorus. */}
            <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
              {l.reviews.items.slice(0, 1).map((r) => (
                <figure key={r.source} className="border-l-[3px] border-accent pl-6 sm:pl-8">
                  <blockquote className="font-display text-[1.55rem] leading-[1.28] text-brand text-pretty sm:text-[2.1rem]">
                    &ldquo;{r.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-5 text-[17px] font-bold text-ink">{r.source}</figcaption>
                </figure>
              ))}
              <div className="grid content-start gap-8">
                {l.reviews.items.slice(1).map((r) => (
                  <figure key={r.source} className="border-t border-line pt-6">
                    <blockquote className="text-[18.5px] leading-relaxed text-ink text-pretty">&ldquo;{r.quote}&rdquo;</blockquote>
                    <figcaption className="mt-3 text-[16px] font-bold text-brand">{r.source}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
            {l.reviews.note ? (
              <p className="mt-12 max-w-[68ch] border-t border-line pt-6 text-[17px] leading-relaxed text-ink">{l.reviews.note}</p>
            ) : null}
          </div>
        </section>
      ) : null}

      {l.packages?.groups.length ? (
        <section className={`${l.packages.tone === "paper" ? "tone-paper" : "border-t border-line bg-canvas"} py-16 sm:py-24`}>
          <div className={wrap}>
            <div className="max-w-2xl">
              <h2 className={`${h2} text-brand`}>{l.packages.title}</h2>
              {l.packages.intro ? (
                <p className="mt-4 text-[18.5px] leading-relaxed text-ink text-pretty">{l.packages.intro}</p>
              ) : null}
            </div>
            <PackageTabs groups={l.packages.groups} venue={venue} />
            {l.packages.note ? (
              <p className="mt-8 max-w-[70ch] text-[16px] leading-relaxed text-muted">{l.packages.note}</p>
            ) : null}
          </div>
        </section>
      ) : null}

      {l.gallery?.images.length ? (
        <section className="border-t border-line bg-canvas py-16 sm:py-24">
          <div className={wrap}>
            <h2 className={`${h2} text-brand`}>{l.gallery.title}</h2>
            {/*
              The first photo gets the big slot; the rest are small portrait tiles,
              so 640px Instagram photos never stretch to full width and go soft.
            */}
            <div className="mt-10 grid grid-cols-3 gap-3 sm:gap-4 lg:h-[480px] lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
              {l.gallery.images.slice(0, 4).map((img, i) => (
                <div
                  key={img.src}
                  className={[
                    "relative overflow-hidden bg-brand",
                    i === 0
                      ? `col-span-3 aspect-[16/10] lg:col-span-1 lg:aspect-auto ${arch ? "rounded-t-full" : "rounded-[14px]"}`
                      : "aspect-[4/5] rounded-[14px] lg:aspect-auto",
                  ].join(" ")}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes={i === 0 ? "(min-width: 1152px) 420px, (min-width: 1024px) 36vw, 100vw" : "(min-width: 1024px) 250px, 33vw"}
                    style={img.position ? { objectPosition: img.position } : undefined}
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {l.extras?.groups.length ? (
        <section className="border-t border-line bg-surface py-16 sm:py-24">
          <div className={`${wrap} grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16`}>
            <div>
              <h2 className={`${h2} text-brand`}>{l.extras.title}</h2>
              {l.extras.intro ? (
                <p className="mt-4 text-[18.5px] leading-relaxed text-ink text-pretty">{l.extras.intro}</p>
              ) : null}
              {l.extras.note ? <p className="mt-4 text-[16px] leading-relaxed text-muted">{l.extras.note}</p> : null}
            </div>
            <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
              {l.extras.groups.map((g) => (
                <div key={g.title} className={g.rows.length > 5 ? "md:row-span-2" : undefined}>
                  <h3 className="font-display text-[1.6rem] leading-tight text-brand">{g.title}</h3>
                  <dl className="mt-3 border-t border-line">
                    {g.rows.map((row) => (
                      <div key={row.name} className="flex items-baseline gap-3 border-b border-line py-3">
                        <dt className="min-w-0 text-[17.5px] leading-snug text-brand">
                          <span className="font-bold">{row.name}</span>
                          {row.detail ? <span className="block text-[15.5px] font-medium text-muted">{row.detail}</span> : null}
                        </dt>
                        <span aria-hidden className="leader self-end text-muted" />
                        <dd className="tabular shrink-0 self-end font-display text-[1.4rem] leading-none text-brand">
                          {row.price}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {l.faqs?.items.length ? (
        <section className="border-t border-line bg-canvas py-16 sm:py-24">
          <div className={`${wrap} grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20`}>
            <h2 className={`${h2} text-brand`}>{l.faqs.title}</h2>
            <div className="border-b border-line">
              {l.faqs.items.map((item) => (
                <details key={item.question} className="group border-t border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[19px] font-bold text-brand [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <Plus className="shrink-0 text-brand transition-transform duration-300 group-open:rotate-45" />
                  </summary>
                  <p className="max-w-[62ch] pb-6 text-[17px] leading-relaxed text-ink">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section id="final-cta" className="bg-panel py-16 text-panel-contrast sm:py-24">
        <div className={`${wrap} grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-20`}>
          <div>
            <h2 className={h2}>Check availability for your date</h2>
            {/* What happens after the questions, said once, right next to the button that starts it. */}
            {l.howItWorks?.steps.length ? (
              <ol aria-label={l.howItWorks.title} className="mt-7 max-w-[56ch] space-y-5">
                {l.howItWorks.steps.map((s, i) => (
                  <li key={s.title} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
                    <span aria-hidden className="tabular font-display text-[1.45rem] leading-[1.15] text-panel-accent">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-[18.5px] font-bold">{s.title}</p>
                      <p className="mt-1 text-[17px] leading-relaxed text-panel-contrast/90">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 max-w-[52ch] text-[18.5px] leading-relaxed text-panel-contrast/90">
                Answer six quick questions and we&rsquo;ll call you at a time that suits you.
              </p>
            )}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <BackToFunnel
                venue={venue}
                location="footer_cta"
                className="btn-primary inline-flex h-14 items-center justify-center rounded-full px-8 text-[18px] font-bold transition-colors"
              >
                Check availability
              </BackToFunnel>
              <CallLink
                href={`tel:${c.phoneHref}`}
                venue={venue}
                location="footer_cta"
                className="tabular inline-flex h-14 items-center justify-center gap-2 rounded-full border border-white/35 px-7 text-[17px] font-bold transition-colors hover:border-white/70"
              >
                <Phone width={18} height={18} /> Call {c.phone}
              </CallLink>
            </div>
          </div>

          <div className="border-t border-white/20 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
            {l.visit ? (
              <>
                <h3 className="font-display text-[1.75rem] leading-tight font-medium">{l.visit.title}</h3>
                <p className="mt-2 text-[17px] leading-relaxed text-panel-contrast/90">{l.visit.text}</p>
              </>
            ) : null}
            <ul className="mt-6 space-y-4 text-[17px]">
              {c.address ? (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 shrink-0 text-panel-accent" />
                  <span>
                    {c.address}
                    {l.visit?.mapUrl ? (
                      <a
                        href={l.visit.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block font-bold text-panel-contrast underline underline-offset-4 hover:decoration-2"
                      >
                        Open in Google Maps
                      </a>
                    ) : null}
                  </span>
                </li>
              ) : null}
              <li className="flex gap-3">
                <Phone className="mt-0.5 shrink-0 text-panel-accent" />
                <CallLink href={`tel:${c.phoneHref}`} venue={venue} location="visit_card" className="tabular hover:underline">
                  {c.phone}
                </CallLink>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 shrink-0 text-panel-accent" />
                <a href={`mailto:${c.email}`} className="break-all hover:underline">
                  {c.email}
                </a>
              </li>
            </ul>
            {c.instagramUrl || c.facebookUrl ? (
              <div className="mt-6 flex gap-3">
                {c.instagramUrl ? (
                  <a
                    href={c.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${config.venue.name} on Instagram`}
                    className="grid size-11 place-items-center rounded-full border border-white/30 transition-colors hover:border-white/70"
                  >
                    <Instagram />
                  </a>
                ) : null}
                {c.facebookUrl ? (
                  <a
                    href={c.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${config.venue.name} on Facebook`}
                    className="grid size-11 place-items-center rounded-full border border-white/30 transition-colors hover:border-white/70"
                  >
                    <Facebook />
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-panel text-panel-contrast/80">
        <div className={`${wrap} flex flex-col items-center justify-between gap-4 py-8 text-[15.5px] sm:flex-row`}>
          <Logo config={config} variant="light" className="h-12" />
          <p>
            © {config.venue.name}, {config.venue.location}
          </p>
          <nav className="flex gap-6">
            <a href={config.venue.privacyPolicyUrl ?? "/privacy"} className="hover:text-panel-contrast hover:underline">
              Privacy
            </a>
            <a href={config.venue.websiteUrl} className="hover:text-panel-contrast hover:underline">
              Main website
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
