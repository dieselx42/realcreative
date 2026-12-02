/**
 * Admin session cookie: a signed, expiring token.
 *
 * Uses only Web Crypto (crypto.subtle) so the SAME code runs in the Edge
 * middleware (which guards every /admin request) and in the Node server action
 * that issues the cookie after a successful login.
 *
 * Token format:  <expiresAtMs>.<nonce>.<signature>
 *   signature = base64url(HMAC-SHA256(key, "admin-session:v1|<exp>|<nonce>"))
 *
 * The signing key is ADMIN_SESSION_SECRET when set, otherwise derived from
 * ADMIN_PASSWORD. Because of that fallback, changing the admin password (or the
 * session secret) instantly signs every existing session out.
 */

export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-mrs_admin" : "mrs_admin";

/** Absolute lifetime of a session. Short on purpose: re-login is cheap. */
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

async function hmacKey(secret: string, usage: KeyUsage): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    [usage],
  );
}

/** The key that signs session tokens, or null when the admin is disabled. */
export async function sessionSecret(): Promise<string | null> {
  const explicit = process.env.ADMIN_SESSION_SECRET;
  if (explicit) return explicit;
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  // Derive a separate key from the password so the password itself is never
  // used directly as the signing key.
  const key = await hmacKey(password, "sign");
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode("admin-session-key:v1"),
  );
  return toBase64Url(new Uint8Array(digest));
}

function payload(exp: number, nonce: string): Uint8Array<ArrayBuffer> {
  return new Uint8Array(encoder.encode(`admin-session:v1|${exp}|${nonce}`));
}

export async function createSessionToken(
  secret: string,
  now: number = Date.now(),
): Promise<string> {
  const exp = now + SESSION_TTL_MS;
  const nonceBytes = crypto.getRandomValues(new Uint8Array(16));
  const nonce = toBase64Url(nonceBytes);
  const key = await hmacKey(secret, "sign");
  const sig = await crypto.subtle.sign("HMAC", key, payload(exp, nonce));
  return `${exp}.${nonce}.${toBase64Url(new Uint8Array(sig))}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
  secret: string,
  now: number = Date.now(),
): Promise<boolean> {
  if (!token || token.length > 300) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expRaw, nonce, sigRaw] = parts;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp <= now) return false;
  // A token can never outlive the configured lifetime, even if forged expiry
  // were somehow signed.
  if (exp > now + SESSION_TTL_MS + 60_000) return false;

  const sig = fromBase64Url(sigRaw);
  if (!sig) return false;

  const key = await hmacKey(secret, "verify");
  // subtle.verify compares in constant time.
  return crypto.subtle.verify("HMAC", key, sig, payload(exp, nonce));
}

/**
 * Only allow redirects back into the admin area (no open redirect through the
 * ?next= parameter).
 */
export function safeNextPath(value: string | null | undefined): string {
  if (!value) return "/admin";
  if (!value.startsWith("/admin")) return "/admin";
  if (value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return "/admin";
  }
  if (value.startsWith("/admin/login") || value.startsWith("/admin/logout")) {
    return "/admin";
  }
  return value;
}
