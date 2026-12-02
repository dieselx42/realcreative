"use server";

import { createHash, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { formatRetry, lockoutStatus, recordLogin } from "@/lib/admin-lockout";
import {
  SESSION_COOKIE,
  SESSION_TTL_MS,
  createSessionToken,
  safeNextPath,
  sessionSecret,
} from "@/lib/admin-session";
import { ipFromHeaders } from "@/lib/rate-limit";
import { isTotpEnabled, verifyTotp } from "@/lib/totp";

/** Compare without leaking the password's length or where it differs. */
function passwordMatches(supplied: string, expected: string): boolean {
  const a = createHash("sha256").update(supplied).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function loginAction(formData: FormData): Promise<void> {
  const next = safeNextPath(String(formData.get("next") ?? ""));
  const back = (error: string, extra = "") =>
    redirect(
      `/admin/login?error=${error}${extra}&next=${encodeURIComponent(next)}`,
    );

  const expected = process.env.ADMIN_PASSWORD;
  const secret = await sessionSecret();
  if (!expected || !secret) return back("disabled");

  const ip = ipFromHeaders(headers());

  // Locked-out clients are refused before the password is even looked at, so
  // a locked client can't keep guessing.
  const status = await lockoutStatus(ip);
  if (status.locked) {
    return back("locked", `&wait=${encodeURIComponent(formatRetry(status.retryAfterSec))}`);
  }

  const supplied = String(formData.get("password") ?? "").slice(0, 256);
  const passwordOk = passwordMatches(supplied, expected);

  // Evaluate the second factor regardless of the password result so the two
  // outcomes are indistinguishable (same error, same timing).
  let secondFactorOk = true;
  if (isTotpEnabled()) {
    try {
      secondFactorOk = verifyTotp(
        process.env.ADMIN_TOTP_SECRET as string,
        String(formData.get("code") ?? ""),
      );
    } catch (error) {
      console.error("Admin login: invalid ADMIN_TOTP_SECRET", error);
      secondFactorOk = false;
    }
  }

  if (!passwordOk || !secondFactorOk) {
    await recordLogin(ip, false);
    await sleep(800); // slows scripted guessing even before the lockout kicks in
    return back("invalid");
  }

  await recordLogin(ip, true);

  cookies().set(SESSION_COOKIE, await createSessionToken(secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });

  redirect(next);
}

export async function logoutAction(): Promise<void> {
  cookies().set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  redirect("/admin/login");
}
