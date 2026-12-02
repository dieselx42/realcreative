/**
 * Google Analytics 4 (property "My Restaurant Score", under the Creative
 * Mindworks account). Only the measurement ID is here; it is public by design.
 */
export const GA_MEASUREMENT_ID = "G-2KFC64GXZ0";

type GtagArgs = [string, ...unknown[]];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: GtagArgs) => void;
  }
}

/**
 * Send a GA4 event. Safe to call anywhere on the client: it does nothing on
 * the server or if analytics is not loaded (development, blocked by the
 * visitor). Never pass personal data or anything the visitor typed into a form.
 */
export function track(
  name: string,
  params?: Record<string, string | number | boolean>,
): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  try {
    window.gtag("event", name, params);
  } catch {
    // Analytics must never break the page.
  }
}

/**
 * Per-scan result URLs carry the restaurant name, website and city in the query
 * string and a unique id in the path. Report them to GA as one generic page.
 */
export function analyticsPath(pathname: string, search: string): string {
  if (pathname.startsWith("/results/")) return "/results";
  return `${pathname}${search}`;
}
