import type { Metadata, Viewport } from "next";
import Script from "next/script";
import type { CSSProperties } from "react";
import { getClientConfig } from "@/clients";
import { fontClasses } from "@/lib/fonts";
import { keys, PROGRESS_TTL_MS } from "@/lib/storage";
import { GtmNoScript, TrackingScripts } from "@/components/TrackingScripts";
import "./globals.css";

/**
 * Runs before hydration. A visitor with saved answers is put back on their
 * question once the funnel hydrates; until then `data-resuming` hides
 * question 1 so it doesn't flash first (globals.css, `.resume-hide`). The
 * funnel removes the attribute. Harmless on other pages: nothing there hides.
 */
function resumeScript(clientId: string) {
  const key = JSON.stringify(keys.progress(clientId));
  return `try{var p=JSON.parse(sessionStorage.getItem(${key})||"null");if(p&&p.step>0&&Date.now()-p.savedAt<${PROGRESS_TTL_MS})document.documentElement.setAttribute("data-resuming","")}catch(e){}`;
}

function siteUrl() {
  const explicit = process.env.SITE_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (explicit) return new URL(explicit);
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

export function generateMetadata(): Metadata {
  const c = getClientConfig();
  return {
    metadataBase: siteUrl(),
    title: c.seo.title,
    description: c.seo.description,
    robots: c.seo.noindex ? { index: false, follow: false } : undefined,
    icons: c.branding.favicon ? { icon: c.branding.favicon, apple: c.branding.favicon } : undefined,
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: c.venue.name,
      title: c.seo.title,
      description: c.seo.description,
      images: [{ url: c.branding.heroImage.src, alt: c.branding.heroImage.alt }],
    },
    formatDetection: { telephone: false },
  };
}

export function generateViewport(): Viewport {
  const c = getClientConfig();
  return {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: c.theme.colors.background,
  };
}

/** Tracking only runs on production builds, and can be switched off per environment. */
const trackingEnabled = process.env.NODE_ENV === "production" && process.env.DISABLE_TRACKING !== "1";

/*
 * The Nook's GTM / Stape snippet goes here once the container is set up:
 * paste the head code into <head> and the noscript iframe straight after
 * <body>, exactly as issued, and leave `tracking.gtmId` empty in the config
 * so GTM doesn't load twice.
 */

export default function RootLayout({ children }: LayoutProps<"/">) {
  const c = getClientConfig();
  const col = c.theme.colors;
  const vars = {
    "--c-brand": col.brand,
    "--c-brand-contrast": col.brandContrast,
    "--c-accent": col.accent,
    "--c-accent-soft": col.accentSoft,
    "--c-accent-contrast": col.accentContrast,
    "--c-background": col.background,
    "--c-surface": col.surface,
    "--c-text": col.text,
    "--c-muted": col.mutedText,
    "--c-border": col.border,
    "--c-panel": col.panel ?? col.brand,
    "--c-panel-contrast": col.panelContrast ?? col.brandContrast,
    "--c-panel-accent": col.panelAccent ?? col.accentSoft,
    "--c-danger": col.danger ?? "#9b1c1c",
    "--c-action": col.action ?? col.brand,
    "--c-action-contrast": col.actionContrast ?? col.brandContrast,
    ...(col.paper
      ? {
          "--p-background": col.paper.background,
          "--p-surface": col.paper.surface,
          "--p-ink": col.paper.ink,
          "--p-text": col.paper.text,
          "--p-muted": col.paper.muted,
          "--p-border": col.paper.border,
          "--p-accent": col.paper.accent,
        }
      : {}),
    colorScheme: c.theme.mode === "dark" ? "dark" : "light",
  } as CSSProperties;

  return (
    // suppressHydrationWarning: the resume script below may add data-resuming before React loads.
    <html
      suppressHydrationWarning
      lang="en-GB"
      data-display={c.theme.fonts.display}
      data-body={c.theme.fonts.body}
      className={`${fontClasses(c.theme.fonts)} antialiased`}
      style={vars}
    >
      <head>{/* Paste The Nook's GTM head code here (see the note above RootLayout). */}</head>
      <body className="min-h-dvh bg-canvas font-sans text-ink">
        {/* Paste The Nook's GTM noscript code here. */}
        <Script id="resume-funnel" strategy="beforeInteractive">
          {resumeScript(c.id)}
        </Script>
        {trackingEnabled ? <GtmNoScript tracking={c.tracking} /> : null}
        {children}
        {trackingEnabled ? <TrackingScripts tracking={c.tracking} /> : null}
      </body>
    </html>
  );
}
