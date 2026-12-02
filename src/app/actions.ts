"use server";

import { randomUUID } from "crypto";

import { redirect } from "next/navigation";
import { z } from "zod";

import {
  sendLeadAlertEmail,
  sendReportEmail,
  type LeadAlertSummary,
} from "@/lib/email";
import { attachLeadToScan, logScan } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import {
  GOAL_OPTIONS,
  leadCaptureSchema,
  scanStartSchema,
  toFieldErrors,
  type FieldErrors,
} from "@/lib/validation";

export interface ScanStartState {
  ok: boolean;
  errors?: FieldErrors;
  formError?: string;
}

/**
 * Step 1 — landing form. Validates the minimal fields + goal, records the scan
 * (so every scan is visible in the admin, not just the ones that convert), then
 * redirects to the results page, which runs the scan statelessly from the query
 * string. No lead is created yet: we show the score first and capture the lead
 * at the email gate (see `captureLead`). This mirrors Owner.com's grader funnel.
 */
export async function startScan(
  _prevState: ScanStartState,
  formData: FormData,
): Promise<ScanStartState> {
  const parsed = scanStartSchema.safeParse({
    restaurantName: formData.get("restaurantName"),
    websiteUrl: formData.get("websiteUrl"),
    city: formData.get("city"),
    goal: formData.get("goal"),
  });

  if (!parsed.success) {
    return { ok: false, errors: toFieldErrors(parsed.error) };
  }

  const scanId = randomUUID();

  // Record the scan up front, keyed on the id the results page uses. Best-effort:
  // never block the visitor from seeing their score if logging fails.
  try {
    await logScan({
      scanId,
      websiteUrl: parsed.data.websiteUrl,
      businessName: parsed.data.restaurantName,
      city: parsed.data.city,
    });
  } catch (error) {
    console.error("Failed to log scan", error);
  }

  const query = new URLSearchParams({
    u: parsed.data.websiteUrl,
    n: parsed.data.restaurantName,
    c: parsed.data.city,
  });
  if (parsed.data.goal) query.set("g", parsed.data.goal);

  // redirect() throws internally, so it must be the last thing we do.
  redirect(`/results/${scanId}?${query.toString()}`);
}

export interface CaptureLeadState {
  ok: boolean;
  errors?: FieldErrors;
  formError?: string;
}

/**
 * Scan context the results page sends along with the lead (hidden JSON field),
 * used only to enrich the new-lead alert email. Client-supplied, so it is
 * validated and bounded — and it is never trusted for anything but display.
 */
const summarySchema = z.object({
  score: z.number().min(0).max(1000).optional(),
  maxScore: z.number().min(1).max(1000).optional(),
  weakest: z
    .array(
      z.object({
        label: z.string().max(80),
        score: z.number().min(0).max(1000),
        max: z.number().min(0).max(1000),
      }),
    )
    .max(3)
    .optional(),
  revenueMonthlyLow: z.number().min(0).max(1e9).optional(),
  revenueMonthlyHigh: z.number().min(0).max(1e9).optional(),
  rank: z.number().int().min(1).max(1000).optional(),
  outOf: z.number().int().min(1).max(1000).optional(),
});

function parseSummary(raw: FormDataEntryValue | null): LeadAlertSummary | undefined {
  if (typeof raw !== "string" || !raw || raw.length > 2000) return undefined;
  try {
    const parsed = summarySchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Step 2 — the email gate on the results page. Persists the full lead (contact
 * info + the scan context carried as hidden fields) and attaches it to the scan
 * started in step 1 (via the hidden `scanId`), flipping that scan from an
 * anonymous visit into a captured lead.
 *
 * A lead is considered captured if EITHER it was durably saved to the database
 * OR the new-lead alert email reached the team — so one flaky dependency never
 * costs a lead, and the visitor is only shown an error if both failed.
 */
export async function captureLead(
  _prevState: CaptureLeadState,
  formData: FormData,
): Promise<CaptureLeadState> {
  const scanIdRaw = formData.get("scanId");
  const scanId = typeof scanIdRaw === "string" && scanIdRaw ? scanIdRaw : null;

  const parsed = leadCaptureSchema.safeParse({
    restaurantName: formData.get("restaurantName"),
    websiteUrl: formData.get("websiteUrl"),
    contactName: formData.get("contactName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    numberOfLocations: formData.get("numberOfLocations"),
    onlineOrderingProvider: formData.get("onlineOrderingProvider"),
    goal: formData.get("goal"),
  });

  if (!parsed.success) {
    return { ok: false, errors: toFieldErrors(parsed.error) };
  }

  // 1. Persist. Only counts as durable when a real database is configured —
  //    the file fallback is wiped on serverless, so it can't be trusted.
  let savedToDatabase = false;
  try {
    await attachLeadToScan(scanId, parsed.data);
    savedToDatabase = isSupabaseConfigured();
  } catch (error) {
    console.error("Failed to save lead to database", error);
  }

  // 2. Notify the team and email the visitor their report — both best-effort,
  //    run together so the visitor isn't kept waiting on two sequential sends.
  const reportUrlRaw = formData.get("reportUrl");
  const reportUrl = typeof reportUrlRaw === "string" ? reportUrlRaw : undefined;
  const goalLabel =
    GOAL_OPTIONS.find((o) => o.value === parsed.data.goal)?.label ?? null;

  const [alertResult, reportResult] = await Promise.allSettled([
    sendLeadAlertEmail({
      contactName: parsed.data.contactName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      restaurantName: parsed.data.restaurantName,
      websiteUrl: parsed.data.websiteUrl,
      city: parsed.data.city,
      numberOfLocations: parsed.data.numberOfLocations,
      goalLabel,
      reportUrl,
      scanId,
      summary: parseSummary(formData.get("scanSummary")),
      savedToDatabase,
    }),
    sendReportEmail({
      to: parsed.data.email,
      contactName: parsed.data.contactName,
      restaurantName: parsed.data.restaurantName,
      reportUrl,
    }),
  ]);

  const alertSent = alertResult.status === "fulfilled" && alertResult.value.ok;
  if (alertResult.status === "rejected") {
    console.warn("Lead alert email threw:", alertResult.reason);
  } else if (!alertResult.value.ok) {
    console.warn("Lead alert email not sent:", alertResult.value.error);
  }

  if (reportResult.status === "rejected") {
    console.warn("Report email threw:", reportResult.reason);
  } else if (
    !reportResult.value.ok &&
    reportResult.value.error !== "RESEND_API_KEY not set"
  ) {
    console.warn("Report email not sent:", reportResult.value.error);
  }

  if (!savedToDatabase && !alertSent) {
    console.error("LEAD NOT CAPTURED (database save and alert email both failed)", {
      scanId,
    });
    return {
      ok: false,
      formError: "Something went wrong. Please try again in a moment.",
    };
  }

  return { ok: true };
}
