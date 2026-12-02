import "server-only";

import { createHash, createHmac, timingSafeEqual } from "crypto";

/**
 * A "scan pass" is a signed, expiring token handed out by the landing-form
 * server action (after the bot check) and required to run a FRESH scan or to
 * submit the lead form. It proves the request came through the form rather than
 * from a script hitting /api/scan/<any-id>?u=<any-url> directly, which would let
 * anyone spend our paid API credits.
 *
 * The signature binds the scan id, the website URL and the expiry, so a pass
 * can't be reused for a different site or a different scan. It is stateless
 * (no database needed) so it keeps working even if the database is down.
 *
 * Already-stored results are served without a pass, so old report links and the
 * admin's links keep working.
 */

/** Long enough for someone to read their report and fill in the email gate. */
const PASS_TTL_MS = 12 * 60 * 60 * 1000;

/**
 * Signing key: SCAN_PASS_SECRET when set, otherwise derived from ADMIN_PASSWORD
 * (a hash of it, so the password itself is never used as the key). If neither
 * exists, enforcement is switched off rather than breaking the whole funnel.
 */
function signingKey(): string | null {
  const explicit = process.env.SCAN_PASS_SECRET;
  if (explicit) return explicit;
  const admin = process.env.ADMIN_PASSWORD;
  if (admin) {
    return createHash("sha256").update(`scan-pass:v1:${admin}`).digest("hex");
  }
  return null;
}

/** True when passes are being issued and checked. */
export function isScanPassEnforced(): boolean {
  return signingKey() !== null;
}

function sign(key: string, scanId: string, websiteUrl: string, exp: number): string {
  return createHmac("sha256", key)
    .update(`${scanId}|${websiteUrl}|${exp}`)
    .digest("base64url");
}

export function createScanPass(scanId: string, websiteUrl: string): string | null {
  const key = signingKey();
  if (!key) return null;
  const exp = Date.now() + PASS_TTL_MS;
  return `${exp}.${sign(key, scanId, websiteUrl, exp)}`;
}

export function verifyScanPass(
  pass: string | null | undefined,
  scanId: string,
  websiteUrl: string,
): boolean {
  const key = signingKey();
  if (!key) return true; // enforcement off (no secret configured)
  if (!pass || pass.length > 200) return false;

  const dot = pass.indexOf(".");
  if (dot < 1) return false;
  const exp = Number(pass.slice(0, dot));
  const signature = pass.slice(dot + 1);
  if (!Number.isFinite(exp) || exp < Date.now() || !signature) return false;

  const expected = Buffer.from(sign(key, scanId, websiteUrl, exp));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
