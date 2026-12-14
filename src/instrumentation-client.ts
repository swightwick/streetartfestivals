const GA_MEASUREMENT_ID = "G-5LZWJN8J9N";
const COOKIE_CONSENT_KEY = "streetartfestivals:cookie-consent";

// Guarded for SSR: this file is normally only ever loaded in the browser
// (Next.js's instrumentation-client convention), but AtlasApp also imports
// grantAnalyticsConsent/declineAnalyticsConsent directly, which pulls this
// module into the server-rendered path for that "use client" component too.
const isBrowser = typeof window !== "undefined";

if (isBrowser) window.dataLayer = window.dataLayer || [];

function gtag(...args: unknown[]) {
  if (isBrowser) window.dataLayer.push(args);
}

function hasAnalyticsConsent(): boolean {
  if (!isBrowser) return false;
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

// Distinct from hasAnalyticsConsent: a visitor who hasn't decided yet and one
// who declined both read as "no consent" there, but AtlasApp needs to tell
// them apart — a visitor with no decision recorded still needs to see the
// welcome modal's cookie choice, even if they've already dismissed an older
// build's welcome copy (see getWelcomeSeenSnapshot in AtlasApp.tsx).
export function hasAnalyticsDecision(): boolean {
  if (!isBrowser) return false;
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_KEY) !== null;
  } catch {
    return false;
  }
}

// Google's Consent Mode defaults analytics_storage to "denied" for UK/EEA
// traffic unless a site signals otherwise — without this, gtag silently
// drops every hit (no network request, no error) regardless of whether our
// own cookie modal was accepted, since gtag never hears about that consent.
gtag("consent", "default", {
  analytics_storage: hasAnalyticsConsent() ? "granted" : "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
});

// Always initialize gtag itself — Consent Mode (not this call) is what
// gates whether hits actually carry identifying data, so config can run
// immediately instead of waiting on the welcome modal's cookie choice.
gtag("js", new Date());
gtag("config", GA_MEASUREMENT_ID);

export function grantAnalyticsConsent() {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, "accepted");
  } catch {
    // Ignore — analytics just won't persist consent across reloads.
  }
  gtag("consent", "update", { analytics_storage: "granted" });
}

export function declineAnalyticsConsent() {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, "declined");
  } catch {
    // Ignore.
  }
  gtag("consent", "update", { analytics_storage: "denied" });
}

export function onRouterTransitionStart(url: string) {
  gtag("event", "page_view", { page_path: url });
}

declare global {
  interface Window {
    dataLayer: unknown[];
  }
}
