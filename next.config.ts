import type { NextConfig } from "next";

/**
 * Hosts that client configs may load photos from. GHL media library hosts are
 * included so images can stay where the client already keeps them; add more
 * here if a client's photos live elsewhere, or put files in /public/clients/<id>/.
 */
const imageHosts = [
  "assets.cdn.filesafe.space",
  "files.leadconnectorhq.com",
  "images.leadconnectorhq.com",
  "storage.googleapis.com",
];

const frameAncestors = process.env.ALLOWED_FRAME_ANCESTORS?.trim() || "'self'";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  // Set ALLOWED_FRAME_ANCESTORS (e.g. "'self' https://*.example.com") to embed the funnel in an iframe.
  { key: "Content-Security-Policy", value: `frame-ancestors ${frameAncestors}; base-uri 'self'; form-action 'self'; object-src 'none'` },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: imageHosts.map((hostname) => ({ protocol: "https" as const, hostname })),
    qualities: [75, 85],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
