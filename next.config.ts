import type { NextConfig } from "next";
import { LEGACY_CATEGORY_SLUGS, LEGACY_TAG_SLUGS } from "./src/lib/blogLegacyRedirects";
import { PREVIEW_FRAME_ANCESTORS } from "./src/lib/landing/preview";
import { LANDING_ASSET_HOSTS } from "./src/lib/landing/image";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const withPWA = require("@ducanh2912/next-pwa").default({
  dest: "public",
  reloadOnOnline: true,
  swMinify: true,
  disable: process.env.NODE_ENV === "development",
  // Top-level next-pwa option (not a workbox one): keep the default caching
  // rules and add ours on top
  extendDefaultRuntimeCaching: true,
  // Default precaches all of public/ (~48MB of images/video) on every first
  // visit. Those are runtime-cached on demand instead.
  publicExcludes: ["!noprecache/**/*", "!img/**/*", "!video/**/*", "!donate/**/*"],
  workboxOptions: {
    disableDevLogs: true,
    // Same for build chunks (~5MB, every route incl. PDF libs): only what a
    // visitor actually loads gets cached, via the default runtime rules.
    exclude: [/./],
    runtimeCaching: [
      {
        // API responses (ours and splitbill-be's) carry per-user data and the
        // cache ignores the Authorization header: never store them, or a
        // slow/offline request could serve another account's data on a
        // shared device. CMS images under /api/landing-assets/ stay cacheable.
        urlPattern: ({ url }: { url: URL }) =>
          url.pathname.startsWith("/api/") && !url.pathname.startsWith("/api/landing-assets/"),
        handler: "NetworkOnly",
      },
      {
        // PostHog proxy (see rewrites): analytics requests are never cached.
        urlPattern: ({ url }: { url: URL }) => url.pathname.startsWith("/ingest/"),
        handler: "NetworkOnly",
      },
      {
        // Manifest must never be served stale/errored from cache — a bad
        // response (e.g. transient 403) would otherwise get cached and
        // keep breaking PWA install/update checks indefinitely.
        urlPattern: /\/manifest\.webmanifest$/i,
        handler: "NetworkFirst",
        options: {
          cacheName: "manifest",
          cacheableResponse: {
            statuses: [200],
          },
          expiration: {
            maxEntries: 1,
            maxAgeSeconds: 3600,
          },
        },
      },
    ],
  },
});

// Private (login-only) areas. robots.txt blocks crawling, but a robots block
// doesn't drop an already-known URL from the index, so send noindex too.
const NOINDEX_PATHS = ["/history", "/member", "/preview"];

const nextConfig: NextConfig = {
  turbopack: {},
  // PostHog calls end in a trailing slash (/ingest/e/); the default redirect
  // would break them behind the rewrite below. The rest of the site keeps
  // the old behaviour through the first rule in redirects().
  skipTrailingSlashRedirect: true,
  async rewrites() {
    // Same-origin proxy to PostHog (US region, must match
    // NEXT_PUBLIC_POSTHOG_UI_HOST) so ad blockers drop fewer events.
    return [
      { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
      { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
    ];
  },
  async headers() {
    return [
      ...NOINDEX_PATHS.flatMap((path) => [path, `${path}/:path*`]).map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
      {
        // CMS live preview is embedded by the admin (splitbill-be) only.
        source: "/preview/:path*",
        headers: [{ key: "Content-Security-Policy", value: `frame-ancestors ${PREVIEW_FRAME_ANCESTORS}` }],
      },
    ];
  },
  async redirects() {
    return [
      // Replaces Next's built-in trailing slash redirect (turned off above for
      // /ingest only), so /blog/ still 308s to /blog and never gets indexed twice.
      { source: "/:path((?!ingest/).+)/", destination: "/:path", permanent: true },
      ...Object.entries(LEGACY_TAG_SLUGS).map(([slug, next]) => ({
        source: `/blog/tag/${slug}`,
        destination: next ? `/blog/tag/${next}` : "/blog",
        permanent: true,
      })),
      ...Object.entries(LEGACY_CATEGORY_SLUGS).map(([slug, next]) => ({
        source: `/blog/category/${slug}`,
        destination: `/blog/category/${next}`,
        permanent: true,
      })),
      // Standalone QR payment pages were removed (0 views in 90 days, audit D1)
      { source: "/create-payment", destination: "/split-bill", permanent: true },
      // Temporary on purpose: old payment links may still be shared in chats, and a
      // cached permanent redirect couldn't be pointed elsewhere later
      { source: "/pay", destination: "/", permanent: false },
      { source: "/pay/:paymentId", destination: "/", permanent: false },
      // /wallet merged into the member area (audit D2)
      { source: "/wallet", destination: "/member/wallet", permanent: true },
      // Wallet detail page folded into the stacked cards on /member/wallet
      { source: "/member/wallet/:id", destination: "/member/wallet?open=:id", permanent: true },
      // Split Later's list and detail live in the member area only. The create
      // wizard used to be /split-later?step=N, so that rule has to come first.
      { source: "/split-later", has: [{ type: "query", key: "step" }], destination: "/split-later/new", permanent: true },
      { source: "/split-later", destination: "/member/split-later", permanent: true },
      {
        source: "/split-later/:bucketId((?!new|quick|cara-pakai)[^/]+)",
        destination: "/member/split-later/:bucketId",
        permanent: true,
      },
      // Friend management moved into the split bill wizard (audit D5)
      { source: "/member/friends", destination: "/split-bill", permanent: true },
    ];
  },
  // Enable Gzip/Brotli compression for CSS and JS — reduces 26KB CSS to ~6-8KB
  compress: true,
  images: {
    // Serve modern formats — AVIF/WebP significantly smaller than PNG/JPG
    formats: ["image/avif", "image/webp"],
    // Cache optimized images for 30 days (default is 60s)
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Device sizes tuned for mobile-first
    deviceSizes: [390, 430, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.dicebear.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "splitbill.my.id",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.splitbill.my.id",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "splitbillonline.netlify.app",
        port: "",
        pathname: "/**",
      },
      // CMS-uploaded landing page images (splitbill-be Netlify Blobs); other
      // CMS image hosts render unoptimized (see isUnoptimizableSrc)
      ...LANDING_ASSET_HOSTS.map((hostname) => ({
        protocol: "https" as const,
        hostname,
        port: "",
        pathname: "/api/landing-assets/**",
      })),
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default withPWA(nextConfig);
