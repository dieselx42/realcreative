import "server-only";

/**
 * Server-side check of a Cloudflare Turnstile token.
 *
 * Activates only when TURNSTILE_SECRET_KEY is set, so the site keeps working
 * before the keys exist. Fails OPEN on problems that are not the visitor's
 * fault (Cloudflare unreachable, or our own secret key being wrong) so a
 * misconfiguration can never silently stop every lead; it fails CLOSED when the
 * token is missing or Cloudflare says it is invalid.
 */

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 5000;

export type TurnstileResult =
  | { ok: true; skipped?: boolean }
  | { ok: false; reason: "missing" | "failed" };

export function isTurnstileConfigured(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY);
}

export async function verifyTurnstile(
  token: unknown,
  ip?: string,
): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true, skipped: true };

  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return { ok: false, reason: "missing" };
  }

  const body = new URLSearchParams({ secret, response: token });
  if (ip && ip !== "unknown") body.set("remoteip", ip);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      console.warn(`Turnstile siteverify responded ${response.status}; allowing`);
      return { ok: true, skipped: true };
    }

    const json = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };
    if (json.success) return { ok: true };

    const codes = json["error-codes"] ?? [];
    if (codes.includes("invalid-input-secret") || codes.includes("missing-input-secret")) {
      console.error("TURNSTILE_SECRET_KEY is wrong; allowing requests until it is fixed");
      return { ok: true, skipped: true };
    }
    console.warn("Turnstile rejected a token:", codes.join(","));
    return { ok: false, reason: "failed" };
  } catch (error) {
    console.warn("Turnstile siteverify failed; allowing", error);
    return { ok: true, skipped: true };
  } finally {
    clearTimeout(timer);
  }
}
