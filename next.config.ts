import type { NextConfig } from "next";

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // Photos are resized in the browser before upload; this is a safety cap.
      bodySizeLimit: "3mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    // Legacy URL map (approved Dec 3, 2026): old addresses from the previous
    // site structure, which still earn search impressions, land on their
    // current equivalents instead of the 404 page. All permanent (308).
    // Feis detail pages are addressed by event ID, so the event lines below
    // use the canonical ID URLs from the live calendar (verified Dec 3, 2026):
    // Christmas Star Feis 2026, North Coast Feis 2027, Feis Na Nollag 2027
    // and Newport Feis 2027.
    // Specific /calendar/event lines come first; the wildcard fallback for
    // any unlisted old event slug must stay last so the specifics win.
    return [
      // Calendar family
      { source: "/calendar", destination: "/feis", permanent: true },
      { source: "/calendar/event/2026-north-coast-feis", destination: "/feis/2ee4d674-c066-4e6b-b3e0-4d0fc00c0898", permanent: true },
      { source: "/calendar/event/christmas-star-feis", destination: "/feis/080ebe76-405e-47df-83e4-077be4518659", permanent: true },
      { source: "/calendar/event/2026-feis-na-nollag", destination: "/feis/f5d7702d-3883-478e-b719-73fbd6d8ee63", permanent: true },
      { source: "/calendar/event/newport-feis", destination: "/feis/1cdaddb0-b86e-4083-aeda-208b43c40ce6", permanent: true },
      { source: "/calendar/event/2027-newport-feis", destination: "/feis/1cdaddb0-b86e-4083-aeda-208b43c40ce6", permanent: true },
      { source: "/calendar/event/2026-hawaii-feis", destination: "/feis", permanent: true },
      { source: "/calendar/event/2027-hershey-feis", destination: "/feis", permanent: true },
      { source: "/calendar/event/2027-north-coast-feis", destination: "/feis/2ee4d674-c066-4e6b-b3e0-4d0fc00c0898", permanent: true },
      { source: "/calendar/event/feis-na-nollag", destination: "/feis/f5d7702d-3883-478e-b719-73fbd6d8ee63", permanent: true },
      { source: "/calendar/event/2026-hershey-feis", destination: "/feis", permanent: true },
      { source: "/calendar/event/2027-hawaii-feis", destination: "/feis", permanent: true },
      { source: "/calendar/event/dreams-come-true-feis", destination: "/feis", permanent: true },
      { source: "/calendar/event/:slug", destination: "/feis", permanent: true },
      // About and blog family
      { source: "/about", destination: "/", permanent: true },
      { source: "/about/contact", destination: "/", permanent: true },
      { source: "/blog/irish-dance-dress-designers", destination: "/vendors", permanent: true },
      // Resources family
      { source: "/resources/dress-designers", destination: "/vendors", permanent: true },
      { source: "/resources/dance-schools", destination: "/schools", permanent: true },
      { source: "/resources", destination: "/", permanent: true },
      { source: "/resources/vendors", destination: "/vendors", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // API routes return JSON only; lock them down completely.
      { source: "/api/:path*", headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'none'" }] },
    ];
  },
};

export default nextConfig;
