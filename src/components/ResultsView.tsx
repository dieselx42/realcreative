"use client";

import { useEffect, useRef, useState } from "react";

import { CommissionPanel } from "@/components/CommissionPanel";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { Logo } from "@/components/Logo";
import { ScoreDial } from "@/components/ScoreDial";
import { track } from "@/lib/analytics";
import { BRAND } from "@/lib/brand";
import { SCORE_CATEGORIES } from "@/lib/scoring/categories";
import { scoreBand } from "@/lib/score-bands";
import { GOAL_OPTIONS } from "@/lib/validation";
import type {
  CrawlFinding,
  PerformanceMetrics,
  ScanApiResponse,
  ScanResult,
  ScanResultMeta,
} from "@/lib/types";

interface ResultsViewProps {
  scanId: string;
  websiteUrl: string;
  businessName?: string;
  city?: string;
  goal?: string;
  /** Signed pass from the landing form; needed to run a fresh scan. */
  scanPass?: string;
}

const SCAN_STEPS = [
  "Loading your homepage…",
  "Checking mobile performance…",
  "Looking for online ordering…",
  "Reviewing local SEO & reviews…",
  "Comparing you to nearby restaurants…",
];

const SCREENSHOT_BASE =
  process.env.NEXT_PUBLIC_SCREENSHOT_BASE || "https://image.thum.io/get/width/1000/";

function matchLabel(m?: string): string {
  if (m === "website") return "matched to your website domain";
  if (m === "name+city") return "matched by name + city";
  if (m === "panel") return "matched to your Google listing";
  return "matched by name near your city";
}

type Tone = "good" | "ni" | "poor";

function toneClass(tone: Tone): string {
  if (tone === "good") return "border-green-200 bg-green-50 text-green-700";
  if (tone === "ni") return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-red-200 bg-red-50 text-red-700";
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

/** Core Web Vitals from PageSpeed as color-graded chips (Google thresholds). */
function PerformanceVitals({ metrics }: { metrics: PerformanceMetrics }) {
  const items: { label: string; value: string; tone: Tone }[] = [];

  if (typeof metrics.lcpMs === "number") {
    items.push({
      label: "LCP",
      value: seconds(metrics.lcpMs),
      tone: metrics.lcpMs <= 2500 ? "good" : metrics.lcpMs <= 4000 ? "ni" : "poor",
    });
  }
  if (typeof metrics.fcpMs === "number") {
    items.push({
      label: "FCP",
      value: seconds(metrics.fcpMs),
      tone: metrics.fcpMs <= 1800 ? "good" : metrics.fcpMs <= 3000 ? "ni" : "poor",
    });
  }
  if (typeof metrics.tbtMs === "number") {
    items.push({
      label: "TBT",
      value: `${Math.round(metrics.tbtMs)}ms`,
      tone: metrics.tbtMs <= 200 ? "good" : metrics.tbtMs <= 600 ? "ni" : "poor",
    });
  }
  if (typeof metrics.cls === "number") {
    items.push({
      label: "CLS",
      value: metrics.cls.toFixed(2),
      tone: metrics.cls <= 0.1 ? "good" : metrics.cls <= 0.25 ? "ni" : "poor",
    });
  }

  if (items.length === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item.label}
          className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium ${toneClass(item.tone)}`}
        >
          <span className="opacity-70">{item.label}</span>
          {item.value}
        </span>
      ))}
    </div>
  );
}

/** Detected/missing features from the homepage crawl as chips. */
function CrawlFindings({ findings }: { findings: CrawlFinding[] }) {
  if (findings.length === 0) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {findings.map((f) => (
        <span
          key={f.label}
          className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium ${
            f.ok
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-slate-200 bg-slate-50 text-slate-400"
          }`}
        >
          <span>{f.ok ? "✓" : "—"}</span>
          {f.label}
        </span>
      ))}
    </div>
  );
}

/** Small "live data" pill shown on categories backed by a real scanner. */
function LiveBadge({
  label,
  tone,
}: {
  label: string;
  tone: "green" | "blue" | "amber";
}) {
  const cls =
    tone === "green"
      ? "bg-green-50 text-green-700"
      : tone === "blue"
        ? "bg-sky-50 text-sky-700"
        : "bg-amber-50 text-amber-700";
  const dot =
    tone === "green"
      ? "bg-green-500"
      : tone === "blue"
        ? "bg-sky-500"
        : "bg-amber-500";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

/** Confirms what we scanned: a homepage screenshot + the matched Google listing. */
function ScannedTargetPanel({
  websiteUrl,
  businessName,
  business,
}: {
  websiteUrl: string;
  businessName?: string;
  business?: ScanResultMeta["businessProfile"];
}) {
  const [imgOk, setImgOk] = useState(true);
  const matched = business?.source === "dataforseo" ? business : undefined;

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-ink">What we scanned</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-[220px,1fr] sm:items-center">
        {imgOk ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`${SCREENSHOT_BASE}${websiteUrl}`}
            alt={`Screenshot of ${websiteUrl}`}
            className="w-full rounded-lg border border-slate-200"
            loading="lazy"
            onError={() => setImgOk(false)}
          />
        ) : (
          <div className="flex aspect-[5/4] w-full items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs text-ink-muted">
            {websiteUrl}
          </div>
        )}
        <div className="text-sm">
          <div className="font-semibold text-ink">
            {businessName ?? "Your restaurant"}
          </div>
          <a
            href={websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-brand-600 hover:underline"
          >
            {websiteUrl}
          </a>
          {matched ? (
            <p className="mt-3 text-ink-soft">
              Google listing{" "}
              <span className="font-semibold text-ink">
                {typeof matched.metrics.rating === "number"
                  ? `${matched.metrics.rating.toFixed(1)}★`
                  : "—"}
              </span>
              {matched.metrics.reviews != null
                ? ` · ${matched.metrics.reviews.toLocaleString()} reviews`
                : ""}{" "}
              <span className="ml-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                {matchLabel(matched.query?.matchedBy)}
              </span>
            </p>
          ) : null}
          <p className="mt-2 text-xs text-ink-muted">
            Scored the wrong spot? Re-run with your full{" "}
            <span className="font-medium">City, State</span> so we match the right
            Google listing.
          </p>
        </div>
      </div>
    </section>
  );
}

/** "pizza restaurant" -> "pizza restaurants", "bakery" -> "bakeries". */
function pluralize(label: string): string {
  if (/s$/.test(label)) return label;
  if (/[^aeiou]y$/.test(label)) return `${label.slice(0, -1)}ies`;
  return `${label}s`;
}

/** How you stack up against same-category restaurants nearby — the hook. */
function CompetitorPanel({
  data,
  rating,
}: {
  data: NonNullable<ScanResultMeta["competitors"]>;
  rating?: number;
}) {
  const standingCopy =
    data.standing === "above"
      ? { text: "ahead of", tone: "text-green-700" }
      : data.standing === "below"
        ? { text: "behind", tone: "text-red-600" }
        : { text: "in line with", tone: "text-ink" };

  const peerLabel = data.categoryLabel
    ? `${pluralize(data.categoryLabel.toLowerCase())} nearby`
    : "nearby restaurants in your category";

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold text-ink">
        How you compare to {peerLabel}
        <LiveBadge label="Live Google data" tone="amber" />
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Your rating
          </div>
          <div className="mt-1 text-2xl font-extrabold text-ink">
            {typeof rating === "number" ? `${rating.toFixed(1)}★` : "—"}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Local average
          </div>
          <div className="mt-1 text-2xl font-extrabold text-ink">
            {typeof data.avgRating === "number" ? `${data.avgRating.toFixed(1)}★` : "—"}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Your rank
          </div>
          <div className="mt-1 text-2xl font-extrabold text-ink">
            {data.rank && data.outOf ? `#${data.rank} of ${data.outOf}` : "—"}
          </div>
        </div>
      </div>

      {typeof rating === "number" && typeof data.avgRating === "number" ? (
        <p className="mt-4 text-sm text-ink-soft">
          Your {rating.toFixed(1)}★ is{" "}
          <span className={`font-semibold ${standingCopy.tone}`}>
            {standingCopy.text}
          </span>{" "}
          the {data.avgRating.toFixed(1)}★ average of {peerLabel}
          {data.avgReviews
            ? ` (who average ${data.avgReviews.toLocaleString()} reviews each)`
            : ""}
          .
        </p>
      ) : null}

      {data.competitors.length > 0 ? (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
          {data.competitors.map((c, i) => (
            <div
              key={`${c.name}-${i}`}
              className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-2.5 text-sm last:border-b-0 sm:items-center"
            >
              <span className="min-w-0">
                <span className="text-ink">{c.name}</span>
                {c.area ? (
                  <span className="ml-2 text-xs text-ink-muted">{c.area}</span>
                ) : null}
              </span>
              <span className="flex-none font-medium text-ink-soft">
                {typeof c.rating === "number" ? `${c.rating.toFixed(1)}★` : "—"}
                <span className="ml-2 text-ink-muted">
                  {c.reviews != null ? `${c.reviews.toLocaleString()} reviews` : ""}
                </span>
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

/**
 * A compact JSON summary of the scan, sent with the lead so the new-lead alert
 * email can show the score and biggest gaps. Display-only.
 */
function buildScanSummary(
  result: ScanResult | null,
  meta: ScanResultMeta | null,
): string {
  if (!result) return "";
  const weakest = [...result.categories]
    .filter((c) => c.maxPoints > 0 && c.measured !== false)
    .sort((a, b) => a.score / a.maxPoints - b.score / b.maxPoints)
    .slice(0, 3)
    .map((c) => ({ label: c.label, score: c.score, max: c.maxPoints }));
  return JSON.stringify({
    score: result.totalScore,
    maxScore: result.maxScore,
    weakest,
    rank: meta?.competitors?.rank,
    outOf: meta?.competitors?.outOf,
  });
}

/**
 * Plays a "scanning" animation while the real scan runs, then reveals the
 * report: score, local comparison, category breakdown, a delivery-commission
 * calculator (when relevant), and a
 * gated action plan (unlocked by capturing the lead's email).
 */
export function ResultsView({
  scanId,
  websiteUrl,
  businessName,
  city,
  goal,
  scanPass,
}: ResultsViewProps) {
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [meta, setMeta] = useState<ScanResultMeta | null>(null);
  const [failed, setFailed] = useState(false);
  const [failMessage, setFailMessage] = useState<string | undefined>();
  const [attempt, setAttempt] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [reviewRequested, setReviewRequested] = useState(false);
  const completedTracked = useRef(false);

  // Analytics: one scan_completed per page view, with the score band only.
  useEffect(() => {
    if (!result || completedTracked.current) return;
    completedTracked.current = true;
    const score = Math.round(result.totalScore);
    const band =
      score >= 80 ? "80-100" : score >= 60 ? "60-79" : score >= 40 ? "40-59" : "0-39";
    track("scan_completed", { score, score_band: band });
  }, [result]);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    setFailMessage(undefined);
    const query = new URLSearchParams({ u: websiteUrl });
    if (businessName) query.set("n", businessName);
    if (city) query.set("c", city);
    if (scanPass) query.set("p", scanPass);

    let attempts = 0;
    const MAX_ATTEMPTS = 40; // ~40 × 3s ≈ 2 min before giving up
    // A slow site can push the server past its time limit (504). The partial work
    // is cached, so asking again usually finishes quickly. Retry server errors and
    // network blips a couple of times; client errors (4xx) fail straight away.
    let errorRetries = 0;
    const MAX_ERROR_RETRIES = 2;

    const poll = async () => {
      try {
        const res = await fetch(`/api/scan/${scanId}?${query.toString()}`);
        if (!res.ok && res.status >= 500 && errorRetries < MAX_ERROR_RETRIES) {
          errorRetries += 1;
          if (!cancelled) setTimeout(poll, 2000);
          return;
        }
        if (!res.ok && res.status !== 202) {
          // Surface the server's reason (unreachable site, rate limit, …) when given.
          let message: string | undefined;
          try {
            const body = (await res.json()) as { error?: unknown };
            if (typeof body.error === "string") message = body.error;
          } catch {
            /* non-JSON error body */
          }
          if (!cancelled) {
            setFailMessage(message);
            setFailed(true);
          }
          return;
        }
        const data = (await res.json()) as ScanApiResponse & { status?: string };
        if (cancelled) return;

        if (data.status === "processing") {
          attempts += 1;
          if (attempts > MAX_ATTEMPTS) {
            setFailed(true);
            return;
          }
          setTimeout(poll, 3000);
          return;
        }

        setResult(data);
        setMeta(data.meta ?? null);
      } catch {
        if (cancelled) return;
        if (errorRetries < MAX_ERROR_RETRIES) {
          errorRetries += 1;
          setTimeout(poll, 2000);
          return;
        }
        setFailed(true);
      }
    };

    poll();
    return () => {
      cancelled = true;
    };
  }, [scanId, websiteUrl, businessName, city, scanPass, attempt]);

  useEffect(() => {
    const isLastStep = step >= SCAN_STEPS.length - 1;
    if (isLastStep) return;
    const timer = setTimeout(() => setStep((s) => s + 1), 700);
    return () => clearTimeout(timer);
  }, [step, result]);

  const revealed = result && step >= SCAN_STEPS.length - 1;

  // The report email links to #growth-review, but that section only exists once
  // the report has rendered, so the browser's own jump to it can't work.
  useEffect(() => {
    if (!revealed || window.location.hash !== "#growth-review") return;
    document.getElementById("growth-review")?.scrollIntoView({ block: "center" });
  }, [revealed]);

  const requestGrowthReview = () => {
    setReviewRequested(true);
    track("cta_click", { cta: "growth_review" });
    const field = document.getElementById("contactName");
    if (!field) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    field.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    field.focus({ preventScroll: true });
  };
  const goalCategory = GOAL_OPTIONS.find((o) => o.value === goal)?.category;

  if (failed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg">
          <h1 className="text-lg font-bold text-ink">Scan didn&apos;t finish</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {failMessage ?? <>We couldn&apos;t score {websiteUrl} just now.</>}
          </p>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setResult(null);
              setAttempt((a) => a + 1);
            }}
            className="btn-primary mt-6"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (!revealed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-6 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600" />
          <h1 className="text-lg font-bold text-ink">Scoring your website</h1>
          <p className="mt-1 truncate text-sm text-ink-muted">{websiteUrl}</p>
          <ul className="mt-6 space-y-2 text-left">
            {SCAN_STEPS.map((label, index) => (
              <li
                key={label}
                className={`flex items-center gap-2 text-sm transition ${
                  index < step ? "text-ink" : "text-ink-muted"
                }`}
              >
                <span
                  className={`flex h-5 w-5 flex-none items-center justify-center rounded-full text-xs ${
                    index < step
                      ? "bg-brand-100 text-brand-700"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {index < step ? "✓" : index + 1}
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </main>
    );
  }

  if (!result) return null;

  const topRecommendations = result.recommendations.slice(0, 5);
  const categoryLabel = (key: string) =>
    SCORE_CATEGORIES.find((c) => c.key === key)?.label;

  // Delivery-app commissions apply only when the scan saw orders going to apps
  // and none of the restaurant's own ordering.
  const orderingFindings =
    meta?.crawl?.source === "crawl" ? (meta.crawl.findings.online_ordering ?? []) : [];
  const orderingMeasured =
    result.categories.find((c) => c.key === "online_ordering")?.measured !== false;
  const foundOrdering = (prefix: string) =>
    orderingFindings.some((f) => f.ok && f.label.toLowerCase().startsWith(prefix));
  const commissionPanel =
    orderingMeasured && foundOrdering("marketplace") && !foundOrdering("direct")
      ? {
          marketplaces: (meta?.crawl?.providers ?? [])
            .filter((p) => p.type === "marketplace")
            .map((p) => p.name),
        }
      : null;

  // Say where the score is strongest and weakest, so the owner doesn't have to
  // work it out from seven bars.
  const ratio = (c: { score: number; maxPoints: number }) => c.score / c.maxPoints;
  const ranked = result.categories
    .filter((c) => c.measured !== false && c.maxPoints > 0)
    .sort((a, b) => ratio(b) - ratio(a));
  const strongest = ranked[0];
  const biggestGap = ranked[ranked.length - 1];
  const showStrongest =
    ranked.length >= 2 && ratio(strongest) > ratio(biggestGap);
  const showGap = showStrongest && ratio(biggestGap) < 0.8;

  // When some areas couldn't be measured, say so next to the score instead of
  // letting a partial score pass as a complete one.
  const unmeasuredCount = result.categories.filter(
    (c) => c.measured === false,
  ).length;
  const partialNote =
    unmeasuredCount > 0
      ? `Partial score: we could measure ${
          result.categories.length - unmeasuredCount
        } of ${result.categories.length} areas for this site. The score is based on those only, and the rest are marked "Not measured" below.`
      : null;

  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      <header className="border-b border-slate-200 bg-white print:hidden">
        <div className="container-page flex h-16 items-center justify-between sm:h-20">
          <a href="/">
            <Logo compact />
          </a>
          <div className="flex min-w-0 items-center gap-4">
            <span className="hidden min-w-0 max-w-[16rem] truncate text-sm text-ink-muted lg:inline xl:max-w-sm">
              Report for {websiteUrl}
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-secondary hidden whitespace-nowrap sm:inline-flex"
            >
              Print / Save PDF
            </button>
          </div>
        </div>
      </header>

      <div className="container-page pt-10">
        {/* Print-only header, since the on-screen nav is hidden in the PDF. */}
        <div className="mb-4 hidden items-baseline justify-between border-b border-slate-200 pb-2 print:flex">
          <span className="text-base font-bold text-ink">
            {BRAND.name} — {businessName ?? websiteUrl}
          </span>
          <span className="text-xs text-ink-muted">{websiteUrl}</span>
        </div>

        <div className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[auto,1fr] lg:items-center">
          <ScoreDial score={result.totalScore} max={result.maxScore} />
          <div>
            <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
              Your {BRAND.scoreName}
            </h1>
            <p className="mt-2 max-w-xl text-ink-soft">
              A preview score based on {websiteUrl}. See how you compare to nearby
              restaurants and which fixes will do the most to win back orders.
            </p>
            {showStrongest ? (
              <p className="mt-3 max-w-xl text-sm text-ink-soft">
                <span className="font-semibold text-green-700">Strongest:</span>{" "}
                {strongest.label} ({strongest.score}/{strongest.maxPoints})
                {showGap ? (
                  <>
                    {" "}
                    <span aria-hidden>&middot;</span>{" "}
                    <span className="font-semibold text-red-700">Biggest gap:</span>{" "}
                    {biggestGap.label} ({biggestGap.score}/{biggestGap.maxPoints})
                  </>
                ) : null}
              </p>
            ) : null}
            {partialNote ? (
              <p className="mt-3 max-w-xl rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                {partialNote}
              </p>
            ) : null}
          </div>
        </div>

        {/* What we scanned — screenshot + matched Google listing */}
        <ScannedTargetPanel
          websiteUrl={websiteUrl}
          businessName={businessName}
          business={meta?.businessProfile}
        />

        {/* Competitor benchmarking */}
        {meta?.competitors ? (
          <CompetitorPanel
            data={meta.competitors}
            rating={meta.businessProfile?.metrics.rating}
          />
        ) : null}

        {/* Delivery-app commissions: only when the scan saw orders going to apps
            and none of the restaurant's own, and only the owner's own figure
            produces a number. */}
        {commissionPanel ? (
          <CommissionPanel marketplaces={commissionPanel.marketplaces} />
        ) : null}

        {/* Category scores */}
        <section className="mt-8">
          <h2 className="text-lg font-bold text-ink">Category breakdown</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {result.categories.map((category) => {
              const unmeasured = category.measured === false;
              const unmeasuredReason = meta?.notMeasured?.find(
                (n) => n.category === category.key,
              )?.reason;
              const pct = unmeasured
                ? 0
                : Math.round((category.score / category.maxPoints) * 100);
              const band = scoreBand(pct);
              const livePerf =
                category.key === "website_performance" &&
                meta?.performance?.source === "pagespeed"
                  ? meta.performance
                  : null;
              const crawlFindings =
                meta?.crawl?.source === "crawl"
                  ? meta.crawl.findings[category.key]
                  : undefined;
              const businessFindings =
                meta?.businessProfile?.source === "dataforseo"
                  ? meta.businessProfile.findings[category.key]
                  : undefined;
              const isGoal = category.key === goalCategory;
              return (
                <div
                  key={category.key}
                  className={`rounded-xl border bg-white p-4 ${
                    isGoal
                      ? "border-brand-400 ring-1 ring-brand-200"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                      {category.label}
                      {isGoal ? (
                        <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-700">
                          Your focus
                        </span>
                      ) : null}
                      {livePerf ? (
                        <LiveBadge label="Live PageSpeed" tone="green" />
                      ) : null}
                      {crawlFindings ? (
                        <LiveBadge label="Live site scan" tone="blue" />
                      ) : null}
                      {businessFindings ? (
                        <LiveBadge label="Live Google data" tone="amber" />
                      ) : null}
                    </span>
                    {unmeasured ? (
                      <span className="text-sm font-semibold text-ink-muted">
                        Not measured
                      </span>
                    ) : (
                      <span className="flex flex-none items-baseline gap-2 text-sm font-semibold text-ink-soft">
                        <span className={`text-xs ${band.textClass}`}>
                          {band.shortLabel}
                        </span>
                        <span>
                          {category.score}
                          <span className="text-ink-muted">
                            /{category.maxPoints}
                          </span>
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: band.color }}
                    />
                  </div>
                  {unmeasured ? (
                    <p className="mt-2 text-xs text-ink-muted">
                      {unmeasuredReason ??
                        "We couldn't measure this area for this site."}
                    </p>
                  ) : null}
                  {livePerf ? (
                    <PerformanceVitals metrics={livePerf.metrics} />
                  ) : null}
                  {crawlFindings ? (
                    <CrawlFindings findings={crawlFindings} />
                  ) : null}
                  {businessFindings ? (
                    <CrawlFindings findings={businessFindings} />
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Recommendations — gated behind the email capture */}
        <section className="mt-10">
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold text-ink">
            Your Top 5 fixes
            {meta?.recommendations?.source === "claude" ? (
              <LiveBadge label="AI-tailored" tone="green" />
            ) : null}
          </h2>

          {unlocked ? (
            <ol className="mt-4 space-y-3">
              {topRecommendations.map((rec) => (
                <li
                  key={`${rec.category}-${rec.priority}`}
                  className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                    {rec.priority}
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                      {categoryLabel(rec.category)}
                    </p>
                    <h3 className="font-semibold text-ink">{rec.title}</h3>
                    <p className="mt-1 text-sm text-ink-soft">{rec.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-4 grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:items-center print:hidden">
              <div>
                <div
                  aria-hidden
                  className="pointer-events-none select-none space-y-2"
                >
                  {topRecommendations.slice(0, 3).map((rec, i) => (
                    <div
                      key={`${rec.category}-${rec.priority}`}
                      className={`rounded-lg border border-slate-200 bg-slate-50 p-3 ${
                        i === 0 ? "" : "blur-sm"
                      }`}
                    >
                      {i === 0 ? (
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                          {categoryLabel(rec.category)}
                        </p>
                      ) : null}
                      <h3 className="text-sm font-semibold text-ink">
                        {i === 0 ? rec.title : "•••••••••••••••••••"}
                      </h3>
                      <p className="mt-1 text-xs text-ink-soft">
                        {i === 0
                          ? rec.detail
                          : "••••••••••••••••••••••••••••••••••••••••••••"}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-sm font-medium text-ink">
                  Enter your details to unlock all 5 prioritized fixes for{" "}
                  {businessName ?? "your restaurant"}.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <LeadCaptureForm
                  context={{
                    scanId,
                    restaurantName: businessName ?? "",
                    websiteUrl,
                    city: city ?? "",
                    goal,
                    scanPass,
                    summary: buildScanSummary(result, meta),
                    wantsReview: reviewRequested,
                  }}
                  onUnlock={() => {
                    track("report_unlocked");
                    setUnlocked(true);
                  }}
                />
              </div>
            </div>
          )}
        </section>

        {/* CTA */}
        <section
          id="growth-review"
          className="mt-10 rounded-2xl bg-ink px-6 py-10 text-center sm:px-10 print:hidden"
        >
          <h2 className="text-2xl font-extrabold text-white">
            Ready to turn this score into more orders?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-slate-300">
            Get a free 30-minute Growth Review. We&apos;ll walk through your
            report and build a prioritized plan for your restaurant.
          </p>
          {unlocked ? (
            <p className="mx-auto mt-6 max-w-xl rounded-lg bg-white/10 px-4 py-3 text-sm font-medium text-white">
              {reviewRequested
                ? "Request received. We'll email you to schedule your free Growth Review."
                : "You're all set. We have your details and will email you to schedule your free Growth Review."}
            </p>
          ) : (
            <>
              <button
                type="button"
                onClick={requestGrowthReview}
                className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Request a Free Growth Review
              </button>
              <p className="mt-3 text-xs text-slate-400">
                {reviewRequested
                  ? "Add your details above and we'll email you to schedule your call."
                  : "We'll ask for your details, then email you to schedule your call."}
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
