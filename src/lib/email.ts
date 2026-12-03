import "server-only";

import { BRAND } from "@/lib/brand";
import type { ReportSummary } from "@/lib/report-summary";
import { scoreBand, type ScoreBandKey } from "@/lib/score-bands";

/**
 * Transactional email via Resend. Everything here is best-effort: if
 * RESEND_API_KEY is missing or a send fails, functions return `{ ok: false }`
 * instead of throwing, so lead capture never breaks on email delivery.
 *
 * Env:
 *   RESEND_API_KEY    required to send anything.
 *   RESEND_FROM       a verified sender, e.g. "My Restaurant Score <reports@yourdomain.com>".
 *                     Without a verified domain Resend only allows its
 *                     onboarding@resend.dev sender, which delivers ONLY to the
 *                     email address of the Resend account owner.
 *   LEAD_NOTIFY_EMAIL who gets the "new lead" alert (comma-separated for several).
 *                     Defaults to BRAND.contactEmail.
 */

// --- Design tokens (mirror tailwind.config.ts) -------------------------------

const C = {
  brand: "#f97316",
  brandButton: "#c2410c",
  brandSoft: "#fff7ed",
  brandBorder: "#fed7aa",
  brandText: "#9a3412",
  ink: "#0f172a",
  soft: "#334155",
  muted: "#64748b",
  line: "#e2e8f0",
  panel: "#f8fafc",
  page: "#f1f5f9",
  white: "#ffffff",
  good: "#047857",
  warn: "#b45309",
  bad: "#b91c1c",
} as const;

const FONT =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

// --- Helpers -----------------------------------------------------------------

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Returns the URL only if it is plain http(s); otherwise null. */
function httpUrl(value?: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

/** Text colors for each band, matching the labels shown on the report page. */
const BAND_COLOR: Record<ScoreBandKey, string> = {
  strong: C.good,
  good: "#4d7c0f",
  needs_work: C.warn,
  at_risk: C.bad,
};

function scoreTone(score: number, max: number) {
  const pct = max > 0 ? (score / max) * 100 : 0;
  if (pct >= 70) return { color: C.good, label: "Strong", opportunity: "Low" };
  if (pct >= 45) return { color: C.warn, label: "Needs work", opportunity: "Medium" };
  return { color: C.bad, label: "Major gaps", opportunity: "High" };
}

function button(href: string, label: string, kind: "primary" | "secondary") {
  const primary = kind === "primary";
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-block;margin:0 8px 8px 0;"><tr><td bgcolor="${primary ? C.brandButton : C.white}" style="border-radius:10px;${primary ? "" : `border:1px solid ${C.line};`}"><a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 20px;font-family:${FONT};font-size:14px;font-weight:700;line-height:20px;color:${primary ? C.white : C.soft};text-decoration:none;border-radius:10px;">${escapeHtml(label)}</a></td></tr></table>`;
}

function detailRow(label: string, valueHtml: string, last = false) {
  const border = last ? "" : `border-bottom:1px solid ${C.line};`;
  return `<tr>
    <td style="padding:11px 0;${border}width:120px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${C.muted};vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:11px 0;${border}font-family:${FONT};font-size:15px;line-height:22px;color:${C.ink};vertical-align:top;">${valueHtml}</td>
  </tr>`;
}

/** Shared branded shell used by every email. */
function shell(opts: { preheader: string; title: string; inner: string; footerNote: string }) {
  const logo = `${BRAND.url}/brand/logo-email.png`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(opts.title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${escapeHtml(opts.preheader)}${"&#847;&zwnj;&nbsp;".repeat(30)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
<tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:${C.white};border:1px solid ${C.line};border-radius:16px;overflow:hidden;">
    <tr><td style="height:6px;line-height:6px;font-size:0;background:${C.brand};">&nbsp;</td></tr>
    <tr><td style="padding:26px 32px 4px;">
      <a href="${BRAND.url}" style="text-decoration:none;"><img src="${logo}" width="250" alt="${escapeHtml(BRAND.name)}" style="display:block;border:0;outline:none;height:auto;max-width:250px;"></a>
    </td></tr>
    ${opts.inner}
    <tr><td style="padding:22px 32px 28px;border-top:1px solid ${C.line};background:${C.panel};">
      <p style="margin:0;font-family:${FONT};font-size:12px;line-height:18px;color:${C.muted};">${opts.footerNote}</p>
      <p style="margin:8px 0 0;font-family:${FONT};font-size:12px;line-height:18px;color:${C.muted};"><strong style="color:${C.soft};">${escapeHtml(BRAND.name)}</strong> &middot; a free tool by <a href="${BRAND.parent.url}" style="color:${C.brandText};text-decoration:underline;">${escapeHtml(BRAND.parent.name)}</a></p>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

// --- Transport ---------------------------------------------------------------

interface SendInput {
  to: string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

async function sendViaResend(input: SendInput): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "RESEND_API_KEY not set" };

  const from = process.env.RESEND_FROM || `${BRAND.name} <onboarding@resend.dev>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return { ok: false, error: `Resend responded ${res.status} ${detail}`.trim() };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Email failed" };
  }
}

// --- New-lead alert (to the team) ---------------------------------------------

export interface LeadAlertSummary {
  score?: number;
  maxScore?: number;
  weakest?: { label: string; score: number; max: number }[];
  rank?: number;
  outOf?: number;
  /** Short facts the scan observed, for the follow-up conversation. */
  signals?: string[];
}

export interface LeadAlertInput {
  contactName: string;
  email: string;
  phone: string;
  restaurantName: string;
  websiteUrl: string;
  city: string;
  numberOfLocations: number;
  goalLabel?: string | null;
  reportUrl?: string;
  scanId?: string | null;
  summary?: LeadAlertSummary;
  /** The visitor asked for a free Growth Review call (we email them to schedule). */
  growthReviewRequested?: boolean;
  /** Whether the lead was durably stored in the database. */
  savedToDatabase: boolean;
}

function alertRecipients(): string[] {
  const raw = process.env.LEAD_NOTIFY_EMAIL || BRAND.contactEmail;
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function buildLeadAlertEmail(input: LeadAlertInput): {
  subject: string;
  html: string;
  text: string;
} {
  const { summary } = input;
  const hasScore =
    typeof summary?.score === "number" && typeof summary?.maxScore === "number";
  const tone = hasScore ? scoreTone(summary!.score!, summary!.maxScore!) : null;
  const pct = hasScore
    ? Math.max(2, Math.min(100, Math.round((summary!.score! / summary!.maxScore!) * 100)))
    : 0;

  const site = httpUrl(input.websiteUrl);
  const report = httpUrl(input.reportUrl);
  const replySubject = `Your ${BRAND.scoreName} for ${input.restaurantName}`;
  const replyHref = `mailto:${input.email}?subject=${encodeURIComponent(replySubject)}`;

  const wantsReview = Boolean(input.growthReviewRequested);
  const subjectPrefix = wantsReview ? "Growth Review request" : "New lead";
  const subject = hasScore
    ? `${subjectPrefix}: ${input.restaurantName} (${input.city}) — scored ${summary!.score}/${summary!.maxScore}`
    : `${subjectPrefix}: ${input.restaurantName} (${input.city})`;

  // Score + opportunity panel
  const scorePanel = hasScore
    ? `<tr><td style="padding:8px 32px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.panel};border:1px solid ${C.line};border-radius:12px;">
        <tr>
          <td style="padding:18px 20px;vertical-align:middle;width:46%;">
            <div style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${C.muted};">${escapeHtml(BRAND.scoreName)}</div>
            <div style="font-family:${FONT};line-height:1;margin-top:6px;"><span style="font-size:44px;font-weight:800;color:${tone!.color};">${summary!.score}</span><span style="font-size:18px;font-weight:600;color:${C.muted};"> / ${summary!.maxScore}</span></div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;"><tr><td style="background:${C.line};border-radius:999px;height:8px;font-size:0;line-height:0;">
              <table role="presentation" width="${pct}%" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:${tone!.color};border-radius:999px;height:8px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
            </td></tr></table>
            <div style="font-family:${FONT};font-size:13px;font-weight:600;color:${tone!.color};margin-top:8px;">${tone!.label}</div>
          </td>
          <td style="padding:18px 20px;vertical-align:middle;border-left:1px solid ${C.line};">
            <div style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${C.muted};">Sales opportunity</div>
            <div style="margin-top:6px;"><span style="display:inline-block;font-family:${FONT};font-size:13px;font-weight:700;color:${C.brandText};background:${C.brandSoft};border:1px solid ${C.brandBorder};border-radius:999px;padding:3px 12px;">${tone!.opportunity}</span></div>
            ${
              typeof summary!.rank === "number" && typeof summary!.outOf === "number"
                ? `<div style="font-family:${FONT};font-size:13px;line-height:19px;color:${C.soft};margin-top:6px;">Ranks <strong>#${summary!.rank}</strong> of ${summary!.outOf} nearby</div>`
                : ""
            }
          </td>
        </tr>
      </table>
    </td></tr>`
    : "";

  // Weakest areas
  const weakest = (summary?.weakest ?? []).slice(0, 3);
  const weakestBlock = weakest.length
    ? `<tr><td style="padding:22px 32px 0;">
      <div style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${C.muted};margin-bottom:8px;">Biggest gaps &mdash; your talking points</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        ${weakest
          .map(
            (w, i) => `<tr><td style="padding:9px 0;${i < weakest.length - 1 ? `border-bottom:1px solid ${C.line};` : ""}font-family:${FONT};font-size:14px;color:${C.ink};">${escapeHtml(w.label)}</td><td align="right" style="padding:9px 0;${i < weakest.length - 1 ? `border-bottom:1px solid ${C.line};` : ""}font-family:${FONT};font-size:14px;font-weight:700;color:${C.bad};white-space:nowrap;">${w.score}<span style="color:${C.muted};font-weight:500;"> / ${w.max}</span></td></tr>`,
          )
          .join("")}
      </table>
    </td></tr>`
    : "";

  // What the scan actually observed, as talking points for the call.
  const signals = (summary?.signals ?? []).slice(0, 5);
  const signalsBlock = signals.length
    ? `<tr><td style="padding:22px 32px 0;">
      <div style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${C.muted};margin-bottom:8px;">What we saw on their site &amp; listing</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        ${signals
          .map(
            (t, i) => `<tr><td style="padding:8px 0;${i < signals.length - 1 ? `border-bottom:1px solid ${C.line};` : ""}font-family:${FONT};font-size:14px;line-height:21px;color:${C.ink};">${escapeHtml(t)}</td></tr>`,
          )
          .join("")}
      </table>
    </td></tr>`
    : "";

  const inner = `
    <tr><td style="padding:22px 32px 0;">
      <span style="display:inline-block;font-family:${FONT};font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:${C.brandText};background:${C.brandSoft};border:1px solid ${C.brandBorder};border-radius:999px;padding:4px 12px;">${wantsReview ? "Growth Review request" : "New lead"}</span>
      <h1 style="margin:14px 0 0;font-family:${FONT};font-size:26px;line-height:32px;font-weight:800;color:${C.ink};">${escapeHtml(input.restaurantName)}</h1>
      <p style="margin:6px 0 0;font-family:${FONT};font-size:15px;line-height:23px;color:${C.soft};"><strong>${escapeHtml(input.contactName)}</strong> ${
        wantsReview
          ? "asked for a free Growth Review. Email them to schedule the call."
          : "just unlocked their full report. Reach out while it&rsquo;s fresh."
      }</p>
    </td></tr>
    ${scorePanel ? `<tr><td style="height:18px;line-height:18px;font-size:0;">&nbsp;</td></tr>${scorePanel}` : ""}
    <tr><td style="padding:22px 32px 0;">
      <div style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${C.muted};margin-bottom:2px;">Contact &amp; restaurant</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:2px solid ${C.ink};margin-top:8px;">
        ${detailRow("Name", `<strong>${escapeHtml(input.contactName)}</strong>`)}
        ${detailRow("Email", `<a href="mailto:${escapeHtml(input.email)}" style="color:${C.brandText};font-weight:600;text-decoration:none;">${escapeHtml(input.email)}</a>`)}
        ${detailRow("Phone", `<a href="tel:${escapeHtml(input.phone.replace(/[^+\d]/g, ""))}" style="color:${C.brandText};font-weight:600;text-decoration:none;">${escapeHtml(input.phone)}</a>`)}
        ${detailRow("Restaurant", escapeHtml(input.restaurantName))}
        ${detailRow("Website", site ? `<a href="${escapeHtml(site)}" style="color:${C.brandText};text-decoration:none;">${escapeHtml(input.websiteUrl)}</a>` : escapeHtml(input.websiteUrl))}
        ${detailRow("City", escapeHtml(input.city))}
        ${detailRow("Locations", escapeHtml(input.numberOfLocations), !input.goalLabel)}
        ${input.goalLabel ? detailRow("#1 goal", escapeHtml(input.goalLabel), true) : ""}
      </table>
    </td></tr>
    ${weakestBlock}
    ${signalsBlock}
    <tr><td style="padding:26px 32px 4px;">
      ${button(replyHref, `Reply to ${firstName(input.contactName)}`, "primary")}${report ? button(report, "View their report", "secondary") : ""}
    </td></tr>
    <tr><td style="padding:8px 32px 26px;">
      <p style="margin:0;font-family:${FONT};font-size:12px;line-height:18px;color:${input.savedToDatabase ? C.muted : C.bad};">${
        input.savedToDatabase
          ? `Saved to your leads database${input.scanId ? ` &middot; scan ${escapeHtml(input.scanId.slice(0, 8))}` : ""}.`
          : `<strong>Heads up:</strong> this lead could not be saved to the database &mdash; this email is the only copy. Please check the Supabase connection.`
      }</p>
    </td></tr>`;

  const html = shell({
    preheader: hasScore
      ? `${input.contactName} · ${input.restaurantName} · scored ${summary!.score}/${summary!.maxScore} · ${input.phone}`
      : `${input.contactName} · ${input.restaurantName} · ${input.phone}`,
    title: subject,
    inner,
    footerNote: `You&rsquo;re receiving this because a visitor unlocked a report on ${escapeHtml(BRAND.domain)}. Received ${escapeHtml(
      new Date().toLocaleString("en-US", {
        timeZone: "America/New_York",
        dateStyle: "medium",
        timeStyle: "short",
      }),
    )} ET.`,
  });

  const lines = [
    `${wantsReview ? "GROWTH REVIEW REQUEST" : "NEW LEAD"} — ${input.restaurantName}`,
    wantsReview
      ? `${input.contactName} asked for a free Growth Review. Email them to schedule the call.`
      : `${input.contactName} just unlocked their full report.`,
    "",
    ...(hasScore
      ? [`${BRAND.scoreName}: ${summary!.score}/${summary!.maxScore} (${tone!.label}) — sales opportunity: ${tone!.opportunity}`]
      : []),
    "",
    `Name: ${input.contactName}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone}`,
    `Restaurant: ${input.restaurantName}`,
    `Website: ${input.websiteUrl}`,
    `City: ${input.city}`,
    `Locations: ${input.numberOfLocations}`,
    ...(input.goalLabel ? [`#1 goal: ${input.goalLabel}`] : []),
    ...(weakest.length
      ? ["", "Biggest gaps:", ...weakest.map((w) => `- ${w.label}: ${w.score}/${w.max}`)]
      : []),
    ...(signals.length
      ? ["", "What we saw on their site & listing:", ...signals.map((t) => `- ${t}`)]
      : []),
    ...(report ? ["", `Report: ${report}`] : []),
    "",
    input.savedToDatabase
      ? "Saved to your leads database."
      : "HEADS UP: this lead could NOT be saved to the database — this email is the only copy.",
  ];

  return { subject, html, text: lines.join("\n") };
}

export async function sendLeadAlertEmail(
  input: LeadAlertInput,
): Promise<{ ok: boolean; error?: string }> {
  const { subject, html, text } = buildLeadAlertEmail(input);
  return sendViaResend({
    to: alertRecipients(),
    subject,
    html,
    text,
    // Hitting "Reply" in the inbox writes straight to the lead.
    replyTo: input.email,
  });
}

// --- Report email (to the visitor) ----------------------------------------------

export interface SendReportEmailInput {
  to: string;
  contactName?: string;
  restaurantName?: string;
  reportUrl?: string;
  /** Built on the server from the saved scan; absent when it can't be loaded. */
  summary?: ReportSummary;
  /** They already asked for a Growth Review, so confirm it instead of offering it. */
  reviewRequested?: boolean;
}

export function buildReportEmail(input: SendReportEmailInput): {
  subject: string;
  html: string;
  text: string;
} {
  const restaurant = input.restaurantName || "your restaurant";
  const name = input.contactName ? firstName(input.contactName) : "there";
  const report = httpUrl(input.reportUrl);
  const summary = input.summary;
  const requested = Boolean(input.reviewRequested);
  // Takes them back to the request section of their report. Never a mailto:
  // calls are scheduled by email once they have asked for one.
  const requestHref = (() => {
    if (!report) return null;
    const u = new URL(report);
    u.hash = "growth-review";
    return u.toString();
  })();

  const hasScore =
    typeof summary?.score === "number" &&
    typeof summary?.maxScore === "number" &&
    summary.maxScore > 0;
  const score = hasScore ? Math.round(summary!.score) : 0;
  const max = hasScore ? Math.round(summary!.maxScore) : 0;
  const band = hasScore ? scoreBand(Math.round((score / max) * 100)) : null;
  const bandColor = band ? BAND_COLOR[band.key] : C.ink;

  const subject = hasScore
    ? `Your ${BRAND.scoreName} for ${restaurant}: ${score}/${max}`
    : `Your ${BRAND.scoreName} for ${restaurant}`;

  const gap = summary?.weakest?.[0];
  const rankLine =
    typeof summary?.rank === "number" && typeof summary?.outOf === "number"
      ? `Ranked #${Math.round(summary.rank)} of ${Math.round(summary.outOf)} nearby on Google`
      : null;

  const scorePanel = hasScore
    ? `<tr><td style="padding:18px 32px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.panel};border:1px solid ${C.line};border-radius:12px;"><tr>
        <td style="padding:16px 20px;vertical-align:middle;width:44%;">
          <div style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${C.muted};">Your score</div>
          <div style="font-family:${FONT};line-height:1;margin-top:6px;"><span style="font-size:44px;font-weight:800;color:${bandColor};">${score}</span><span style="font-size:18px;font-weight:600;color:${C.muted};"> / ${max}</span></div>
          <div style="font-family:${FONT};font-size:13px;font-weight:700;color:${bandColor};margin-top:8px;">${escapeHtml(band!.label)}</div>
        </td>
        <td style="padding:16px 20px;vertical-align:middle;border-left:1px solid ${C.line};">
          ${rankLine ? `<div style="font-family:${FONT};font-size:14px;line-height:21px;color:${C.soft};">${escapeHtml(rankLine)}</div>` : ""}
          ${gap && gap.score / gap.max < 0.8 ? `<div style="font-family:${FONT};font-size:14px;line-height:21px;color:${C.soft};margin-top:${rankLine ? "8px" : "0"};">Biggest gap: <strong style="color:${C.ink};">${escapeHtml(gap.label)}</strong> (${gap.score}/${gap.max})</div>` : ""}
        </td>
      </tr></table>
    </td></tr>`
    : "";

  const fix = summary?.topFix;
  const fixBlock = fix
    ? `<tr><td style="padding:14px 32px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${C.line};border-radius:12px;"><tr><td style="padding:16px 20px;">
        <div style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${C.muted};">Your #1 fix</div>
        <div style="font-family:${FONT};font-size:16px;line-height:23px;font-weight:700;color:${C.ink};margin-top:6px;">${escapeHtml(fix.title)}</div>
        <p style="margin:6px 0 0;font-family:${FONT};font-size:14px;line-height:22px;color:${C.soft};">${escapeHtml(fix.detail)}</p>
      </td></tr></table>
    </td></tr>`
    : "";

  const intro = hasScore
    ? `Thanks for scoring <strong style="color:${C.ink};">${escapeHtml(restaurant)}</strong>. Here is where you landed. The full report has how you compare to nearby restaurants and all five prioritized fixes.`
    : `Thanks for scoring <strong style="color:${C.ink};">${escapeHtml(restaurant)}</strong>. Your report shows how you compare to nearby restaurants and the highest-impact fixes to win back orders.`;

  const inner = `
    <tr><td style="padding:22px 32px 0;">
      <h1 style="margin:0;font-family:${FONT};font-size:26px;line-height:32px;font-weight:800;color:${C.ink};">Your ${escapeHtml(BRAND.scoreName)} is ready</h1>
      <p style="margin:14px 0 0;font-family:${FONT};font-size:15px;line-height:24px;color:${C.soft};">Hi ${escapeHtml(name)},</p>
      <p style="margin:10px 0 0;font-family:${FONT};font-size:15px;line-height:24px;color:${C.soft};">${intro}</p>
    </td></tr>
    ${scorePanel}
    ${fixBlock}
    <tr><td style="padding:22px 32px 0;">${report ? button(report, "View your full report", "primary") : ""}</td></tr>
    <tr><td style="padding:14px 32px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.brandSoft};border:1px solid ${C.brandBorder};border-radius:12px;"><tr><td style="padding:18px 20px;">
        <div style="font-family:${FONT};font-size:15px;font-weight:700;color:${C.ink};">${requested ? "Your Growth Review request is in" : "Want help acting on it?"}</div>
        <p style="margin:6px 0 ${requested || !requestHref ? "0" : "14px"};font-family:${FONT};font-size:14px;line-height:22px;color:${C.soft};">${
          requested
            ? "We&rsquo;ll email you to find a time for your free 30-minute Growth Review, where we&rsquo;ll walk through your report together."
            : "A free 30-minute Growth Review is a walk through your report and a prioritized plan for your restaurant. Request one from your report and we&rsquo;ll email you to schedule it."
        }</p>
        ${!requested && requestHref ? button(requestHref, "Request a Free Growth Review", "secondary") : ""}
      </td></tr></table>
    </td></tr>
    <tr><td style="padding:22px 32px 26px;">
      <p style="margin:0;font-family:${FONT};font-size:14px;line-height:22px;color:${C.soft};">Questions? Just reply to this email.</p>
    </td></tr>`;

  const html = shell({
    preheader: hasScore
      ? `${restaurant} scored ${score}/${max}. See your #1 fix and the full report.`
      : `Your ${BRAND.scoreName} report for ${restaurant} is ready.`,
    title: subject,
    inner,
    footerNote: `You&rsquo;re receiving this because you requested a report on ${escapeHtml(BRAND.domain)}.`,
  });

  const text = [
    `Hi ${name},`,
    "",
    hasScore
      ? `Thanks for scoring ${restaurant}. Here is where you landed. The full report has how you compare to nearby restaurants and all five prioritized fixes.`
      : `Thanks for scoring ${restaurant}. Your ${BRAND.scoreName} report shows how you compare to nearby restaurants and the highest-impact fixes to win back orders.`,
    ...(hasScore
      ? [
          "",
          `Your score: ${score}/${max} (${band!.label})`,
          ...(rankLine ? [rankLine] : []),
          ...(gap && gap.score / gap.max < 0.8
            ? [`Biggest gap: ${gap.label} (${gap.score}/${gap.max})`]
            : []),
        ]
      : []),
    ...(fix ? ["", `Your #1 fix: ${fix.title}`, fix.detail] : []),
    ...(report ? ["", `View your full report: ${report}`] : []),
    "",
    requested
      ? "Your Growth Review request is in. We'll email you to find a time for your free 30-minute call."
      : `Want help acting on it? Request a free 30-minute Growth Review from your report and we'll email you to schedule it${requestHref ? `: ${requestHref}` : "."}`,
    "",
    `— ${BRAND.name}, a free tool by ${BRAND.parent.name}`,
  ].join("\n");

  return { subject, html, text };
}

export async function sendReportEmail(
  input: SendReportEmailInput,
): Promise<{ ok: boolean; error?: string }> {
  const { subject, html, text } = buildReportEmail(input);
  return sendViaResend({
    to: [input.to],
    subject,
    html,
    text,
    replyTo: BRAND.contactEmail,
  });
}
