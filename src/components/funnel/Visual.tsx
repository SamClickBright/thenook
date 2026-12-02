"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import type { ClientConfig, ImageAsset, KeyFact } from "@/config/types";
import { Arch } from "@/components/Arch";
import { cn, Headline, Logo } from "@/components/Brand";
import { MapPin, Phone } from "@/components/icons";
import { Mark } from "@/components/Mark";
import { pushEvent } from "@/lib/tracking";

/**
 * Cross-fades to a new photo whenever `image` changes (a response to the
 * visitor's choice). The current photo stays until the new one has loaded,
 * so a slow image never leaves the panel black. `upcoming` photos are fetched
 * once the browser is idle, so the first swap is usually instant.
 */
function CrossfadeImage({
  image,
  sizes,
  preload,
  upcoming,
}: {
  image: ImageAsset;
  sizes: string;
  preload?: boolean;
  upcoming?: ImageAsset[];
}) {
  // layers[0] is on screen; a newer photo waits on top (invisible) until it loads.
  const [layers, setLayers] = useState<ImageAsset[]>([image]);
  const [current, setCurrent] = useState(image.src);
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());

  if (image.src !== current) {
    setCurrent(image.src);
    setLayers((prev) => {
      const top = prev[prev.length - 1];
      const base = prev.length > 1 && loaded.has(top.src) ? top : prev[0];
      return base.src === image.src ? [base] : [base, image];
    });
  }

  useEffect(() => {
    if (!upcoming?.length || !window.matchMedia("(min-width: 1024px)").matches) return;
    const run = () => {
      for (const img of upcoming) {
        // Same srcset and sizes as the <Image> below, so the browser caches the file it will use.
        const { props } = getImageProps({ src: img.src, alt: "", fill: true, sizes });
        const el = new window.Image();
        if (props.sizes) el.sizes = props.sizes;
        if (props.srcSet) el.srcset = props.srcSet;
        el.src = props.src;
      }
    };
    // Safari has no requestIdleCallback.
    const w = window as Window & { requestIdleCallback?: Window["requestIdleCallback"] };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(run, { timeout: 4000 });
      return () => w.cancelIdleCallback(id);
    }
    const t = window.setTimeout(run, 2500);
    return () => window.clearTimeout(t);
  }, [upcoming, sizes]);

  return (
    <>
      {layers.map((layer, i) => {
        const incoming = i > 0;
        return (
          <div
            key={layer.src}
            className={cn("absolute inset-0", incoming && (loaded.has(layer.src) ? "animate-fade" : "opacity-0"))}
            onAnimationEnd={incoming ? () => setLayers((l) => l.slice(-1)) : undefined}
          >
            <Image
              src={layer.src}
              alt={layer.alt}
              fill
              sizes={sizes}
              preload={preload && i === 0 && layers.length === 1}
              onLoad={() => setLoaded((s) => (s.has(layer.src) ? s : new Set(s).add(layer.src)))}
              style={layer.position ? { objectPosition: layer.position } : undefined}
              className="object-cover"
            />
          </div>
        );
      })}
    </>
  );
}

/**
 * Statement lines: label, dotted leader, value. Used for venues whose offer is
 * best said in figures ("Venue hire … £0").
 */
export function KeyFacts({ facts, size }: { facts: KeyFact[]; size: "panel" | "compact" }) {
  const panel = size === "panel";
  return (
    <dl className={cn("border-y", panel ? "border-panel-accent/45 py-1.5" : "border-line")}>
      {facts.map((fact, i) => (
        <div
          key={fact.label}
          className={cn(
            "flex items-baseline gap-3",
            panel ? "py-3" : "py-2.5",
            i > 0 && (panel ? "border-t border-panel-contrast/10" : "border-t border-line"),
          )}
        >
          <dt className={cn("shrink-0 font-bold", panel ? "text-[17.5px] text-panel-contrast/90" : "text-[17.5px] text-ink")}>
            {fact.label}
          </dt>
          <span aria-hidden className={cn("leader", panel ? "text-panel-accent" : "text-muted")} />
          <dd
            className={cn(
              "tabular shrink-0 font-display leading-none",
              panel ? "text-panel-contrast" : "text-brand",
              fact.highlight ? (panel ? "text-[2.75rem]" : "text-[2.1rem]") : panel ? "text-[1.5rem]" : "text-[1.35rem]",
            )}
          >
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Desktop side panel: the logo, the venue pitch and either the arched window
 * photo (follows the visitor's choice) or the statement of key facts.
 */
export function DesktopVisual({
  config,
  image,
  upcoming,
  children,
}: {
  config: ClientConfig;
  image: ImageAsset;
  /** Photos the panel may switch to next (fetched when idle). */
  upcoming?: ImageAsset[];
  children?: ReactNode;
}) {
  const b = config.branding;
  const facts = b.keyFacts?.length ? b.keyFacts : null;

  return (
    <aside className="relative hidden lg:block">
      <div className="sticky top-0 flex h-dvh flex-col overflow-hidden bg-panel px-10 pt-9 pb-9 text-panel-contrast xl:px-14">
        {facts ? (
          <div aria-hidden className="absolute inset-0">
            {/* 1px on phones: the panel is hidden there, so don't download a big image. */}
            {b.panelImage ? (
              <Image
                src={b.panelImage.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 1px"
                style={b.panelImage.position ? { objectPosition: b.panelImage.position } : undefined}
                className="object-cover"
              />
            ) : (
              // No fixed panel photo: show the occasion the visitor picks.
              <CrossfadeImage image={image} sizes="(min-width: 1024px) 50vw, 1px" preload upcoming={upcoming} />
            )}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--c-panel)_30%,transparent)_0%,color-mix(in_srgb,var(--c-panel)_10%,transparent)_22%,color-mix(in_srgb,var(--c-panel)_72%,transparent)_52%,var(--c-panel)_84%)]" />
          </div>
        ) : null}

        <a href={config.venue.websiteUrl} className="relative block w-fit" aria-label={`${config.venue.name} website`}>
          <Logo config={config} variant="light" className="h-[68px]" preload />
        </a>

        {facts ? (
          // A soft shadow keeps the text crisp where it crosses candle flames in the photo.
          <div className="relative flex min-h-0 flex-1 flex-col justify-end pt-8 [text-shadow:0_1px_14px_rgb(0_0_0/0.7)]">
            {children ?? (
              <>
                {b.eyebrow ? (
                  <p className="mb-4 flex items-center gap-2 text-[16px] font-bold text-panel-contrast">
                    <Mark config={config} width={17} height={17} className="text-panel-accent" />
                    {b.eyebrow}
                  </p>
                ) : null}
                <h1 className="max-w-[13ch] font-display text-[3.4rem] leading-[0.98] text-balance xl:text-[4.1rem]">
                  <Headline text={b.headline} />
                </h1>
                <p className="mt-5 max-w-[42ch] text-[18.5px] leading-relaxed text-panel-contrast/90 text-pretty">
                  {b.subheadline}
                </p>
              </>
            )}
            <div className="mt-9 max-w-[30rem]">
              <KeyFacts facts={facts} size="panel" />
            </div>
          </div>
        ) : (
          <>
            <div className="flex min-h-0 flex-1 items-end pt-8">
              <Arch tone="dark" reveal className="h-full max-h-[540px] w-full max-w-[350px] xl:max-w-[390px]">
                <CrossfadeImage image={image} sizes="(min-width: 1024px) 390px, 1px" preload />
              </Arch>
            </div>

            {children ?? (
              <div className="mt-8 max-w-xl">
                {b.eyebrow ? <p className="text-[15px] font-medium text-panel-accent">{b.eyebrow}</p> : null}
                <h1 className="mt-2 font-display text-[2.7rem] leading-[1.04] font-medium tracking-[-0.015em] text-balance xl:text-[3.2rem]">
                  <Headline text={b.headline} />
                </h1>
                <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5">
                  {b.trustPoints.map((point) => (
                    <li key={point} className="flex items-center gap-2 text-[15.5px] text-panel-contrast/90">
                      <Mark config={config} width={16} height={16} className="text-panel-accent" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        <div className="relative mt-7 flex items-center justify-between gap-6 border-t border-panel-contrast/15 pt-5 text-[15px] text-panel-contrast/85">
          <span className="inline-flex items-center gap-2">
            <MapPin width={16} height={16} />
            {config.venue.location}
          </span>
          <a
            href={`tel:${config.contact.phoneHref}`}
            onClick={() => pushEvent("click_to_call", { venue: config.id, location: "side_panel" })}
            className="tabular inline-flex items-center gap-2 transition-colors hover:text-panel-contrast"
          >
            <Phone width={16} height={16} />
            {config.contact.phone}
          </a>
        </div>
      </div>
    </aside>
  );
}

/**
 * Mobile: the headline (and any highlighted fact) above the first question.
 * With `mobileHeroImage`, a wide photo strip sits above it, so someone arriving
 * from an ad sees the place before the first question.
 */
export function MobileHero({ config }: { config: ClientConfig }) {
  const b = config.branding;
  const highlights = b.keyFacts?.filter((f) => f.highlight) ?? [];
  const photo = b.mobileHeroImage;
  return (
    <section className={cn("px-5 sm:px-8 lg:hidden", photo ? "pt-0" : "pt-5 sm:pt-10")}>
      {photo ? (
        // Full bleed: undo the section's side padding. 1px on desktop, where this is hidden.
        <div className="relative -mx-5 mb-5 aspect-[2/1] overflow-hidden bg-surface sm:-mx-8 sm:mb-8 sm:aspect-[5/2]">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            preload
            sizes="(min-width: 1024px) 1px, 100vw"
            style={photo.position ? { objectPosition: photo.position } : undefined}
            className="object-cover"
          />
        </div>
      ) : null}
      {b.eyebrow ? (
        <p className="flex items-center gap-2 text-[15.5px] font-bold text-ink">
          <Mark config={config} width={16} height={16} className="text-accent" />
          {b.eyebrow}
        </p>
      ) : null}
      <h1 className="mt-2 max-w-md font-display text-[2.35rem] leading-[1.04] font-medium tracking-[-0.02em] text-brand text-balance sm:text-[3.2rem]">
        <Headline text={b.headline} />
      </h1>
      {highlights.length ? (
        <div className="mt-5 max-w-md">
          <KeyFacts facts={highlights} size="compact" />
        </div>
      ) : null}
    </section>
  );
}
