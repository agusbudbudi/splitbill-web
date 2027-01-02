import type { PostHog } from "posthog-js";

// Product analytics (PostHog), same setup as Mentor.QA. Thin wrapper so the
// rest of the app never imports posthog-js directly:
// - posthog-js is loaded with a dynamic import when the browser is idle, so it
//   stays out of the main chunk and doesn't compete with the LCP.
// - Calls made before it loads are queued and replayed after init.
// - No-op without NEXT_PUBLIC_POSTHOG_KEY, and until initPostHog() runs. The
//   root layout only mounts <PostHogInit> on the Vercel production deploy (or
//   with NEXT_PUBLIC_POSTHOG_DEBUG=1), same rule as GA, so local dev and
//   preview deploys stay out of the real data.
//
// Requests go to /ingest, a same-origin rewrite to PostHog (next.config.ts),
// so ad blockers drop fewer events.
//
// Events are not tracked here directly: trackEvent/identifyUser/clearUser in
// gtag.ts mirror every GA call to PostHog, so both tools get the same events.

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const DEBUG = process.env.NEXT_PUBLIC_POSTHOG_DEBUG === "1";
// Must match the region of the rewrite targets in next.config.ts.
const UI_HOST = process.env.NEXT_PUBLIC_POSTHOG_UI_HOST ?? "https://us.posthog.com";

export type AnalyticsProps = Record<string, unknown>;

type Call = (ph: PostHog) => void;

let client: PostHog | null = null;
let started = false;
const queue: Call[] = [];

// Cap for calls made while posthog-js is still loading (it loads on idle).
const MAX_QUEUE = 100;

function run(call: Call): void {
  // Not started: disabled on this deploy, drop instead of queueing forever.
  if (!started) return;
  if (client) call(client);
  else if (queue.length < MAX_QUEUE) queue.push(call);
}

function whenIdle(fn: () => void): void {
  if ("requestIdleCallback" in window) window.requestIdleCallback(fn, { timeout: 3000 });
  else setTimeout(fn, 1500);
}

/** Call once at startup (PostHogInit). Safe to call without a key. */
export function initPostHog(): void {
  if (!KEY || started || typeof window === "undefined") return;
  started = true;
  whenIdle(() => {
    import("posthog-js")
      .then(({ default: posthog }) => {
        posthog.init(KEY!, {
          api_host: "/ingest",
          ui_host: UI_HOST,
          defaults: "2025-05-24",
          // App Router: one $pageview per client-side navigation.
          capture_pageview: "history_change",
          // Anonymous visitors don't create person profiles (cheaper);
          // identifyPostHogUser() upgrades them on login.
          person_profiles: "identified_only",
          session_recording: { maskAllInputs: true },
          debug: DEBUG,
        });
        client = posthog;
        queue.splice(0).forEach((call) => call(posthog));
      })
      .catch(() => {
        // Analytics must never break the app (offline, blocked chunk).
        queue.length = 0;
      });
  });
}

export function capturePostHog(event: string, props?: AnalyticsProps): void {
  run((ph) => ph.capture(event, props));
}

/** Link this browser's (guest) history to the logged-in account. */
export function identifyPostHogUser(userId: string, props?: AnalyticsProps): void {
  run((ph) => ph.identify(userId, props));
}

export function setPostHogUserProperties(props: AnalyticsProps): void {
  run((ph) => ph.setPersonProperties(props));
}

/** On logout: start a fresh anonymous id so the next person isn't merged in. */
export function resetPostHogUser(): void {
  run((ph) => ph.reset());
}
