import "server-only";

import { createHmac, timingSafeEqual } from "crypto";

/**
 * Minimal RFC 6238 TOTP (the 6-digit codes Google Authenticator, 1Password,
 * Authy etc. produce). Used as an optional second factor for /admin: it is
 * enforced only when ADMIN_TOTP_SECRET is set.
 */

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP_SECONDS = 30;
const DIGITS = 6;

export function base32Decode(input: string): Buffer {
  const clean = input.replace(/[\s=-]/g, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    const index = ALPHABET.indexOf(char);
    if (index === -1) throw new Error("Invalid base32 character");
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function totpAt(secretBase32: string, timeMs: number): string {
  const counter = Math.floor(timeMs / 1000 / STEP_SECONDS);
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac("sha1", base32Decode(secretBase32))
    .update(message)
    .digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    (hmac[offset + 1] << 16) |
    (hmac[offset + 2] << 8) |
    hmac[offset + 3];
  return String(binary % 10 ** DIGITS).padStart(DIGITS, "0");
}

/** Accepts the current code and one step either side (clock drift). */
export function verifyTotp(
  secretBase32: string,
  code: string,
  now: number = Date.now(),
): boolean {
  const supplied = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(supplied)) return false;
  let ok = false;
  for (const drift of [-1, 0, 1]) {
    const expected = totpAt(secretBase32, now + drift * STEP_SECONDS * 1000);
    // No early exit: always compare all three windows.
    if (timingSafeEqual(Buffer.from(expected), Buffer.from(supplied))) ok = true;
  }
  return ok;
}

export function isTotpEnabled(): boolean {
  return Boolean(process.env.ADMIN_TOTP_SECRET);
}
