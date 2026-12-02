"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { analyticsPath } from "@/lib/analytics";

/**
 * Sends a GA4 page_view on the first load and on every client-side navigation.
 * Result pages are reported as a single generic path (see analyticsPath), and
 * the admin is never tracked.
 */
export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (typeof window.gtag !== "function") return;
    const path = analyticsPath(pathname, window.location.search);
    window.gtag("event", "page_view", {
      page_location: `${window.location.origin}${path}`,
      page_path: path.split("?")[0],
      page_title: document.title,
    });
  }, [pathname]);

  return null;
}
