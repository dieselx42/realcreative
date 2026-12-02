"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";

interface TurnstileApi {
  render(element: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId?: string): void;
  remove(widgetId?: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Cloudflare Turnstile bot check. Renders nothing at all until
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. Uses the "interaction-only" appearance,
 * so visitors normally see nothing; a checkbox only appears if Cloudflare needs
 * a human to confirm. The token lands in a hidden `cf-turnstile-response` field
 * inside the surrounding <form>, and the server action verifies it.
 *
 * Tokens are single-use, so pass a changing `resetSignal` (e.g. the form state)
 * to fetch a fresh one after each submission.
 */
export function TurnstileField({ resetSignal }: { resetSignal?: unknown }) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  const mount = useCallback(() => {
    if (!SITE_KEY || !container.current || !window.turnstile || widgetId.current) {
      return;
    }
    widgetId.current = window.turnstile.render(container.current, {
      sitekey: SITE_KEY,
      appearance: "interaction-only",
      theme: "light",
    });
  }, []);

  useEffect(() => {
    mount(); // the script may already be loaded (client-side navigation)
    return () => {
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
      }
      widgetId.current = null;
    };
  }, [mount]);

  useEffect(() => {
    if (widgetId.current && window.turnstile) {
      window.turnstile.reset(widgetId.current);
    }
  }, [resetSignal]);

  if (!SITE_KEY) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={mount}
      />
      <div ref={container} />
    </>
  );
}
