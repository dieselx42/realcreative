import "server-only";

import type { StoredScanResult } from "@/lib/store";

/**
 * A short, factual summary of a stored scan, built on the server from the saved
 * result (never from anything the browser sends). It feeds the report email the
 * restaurant receives and the new-lead alert the team receives.
 */
export interface ReportSummary {
  score: number;
  maxScore: number;
  /** Rank among nearby restaurants (Google data), when we have it. */
  rank?: number;
  outOf?: number;
  strongest?: { label: string; score: number; max: number };
  /** Lowest-scoring measured areas, worst first (up to 3). */
  weakest: { label: string; score: number; max: number }[];
  /** The free #1 fix, which the report shows before the email gate. */
  topFix?: { title: string; detail: string };
  /** Short facts from the scan, for the team's follow-up conversation. */
  signals: string[];
}

const MAX_SIGNALS = 5;

function findingOk(
  findings: { label: string; ok: boolean }[] | undefined,
  prefix: string,
): boolean {
  return (findings ?? []).some(
    (f) => f.ok && f.label.toLowerCase().startsWith(prefix.toLowerCase()),
  );
}

export function summarizeStored(stored: StoredScanResult): ReportSummary {
  const { result, meta } = stored;

  const measured = result.categories.filter(
    (c) => c.measured !== false && c.maxPoints > 0,
  );
  const byRatio = [...measured].sort(
    (a, b) => a.score / a.maxPoints - b.score / b.maxPoints,
  );
  const area = (c: (typeof measured)[number]) => ({
    label: c.label,
    score: c.score,
    max: c.maxPoints,
  });
  const weakest = byRatio.slice(0, 3).map(area);
  const best = byRatio.length >= 2 ? byRatio[byRatio.length - 1] : undefined;

  const first = [...result.recommendations].sort(
    (a, b) => a.priority - b.priority,
  )[0];

  // --- Signals: only things the scan actually observed. ---
  const signals: string[] = [];
  const crawled = meta.crawl?.source === "crawl" ? meta.crawl : undefined;
  const orderingMeasured =
    result.categories.find((c) => c.key === "online_ordering")?.measured !== false;
  const retentionMeasured =
    result.categories.find((c) => c.key === "retention_crm")?.measured !== false;

  if (crawled && orderingMeasured) {
    const ordering = crawled.findings.online_ordering;
    if (findingOk(ordering, "marketplace") && !findingOk(ordering, "direct")) {
      const names = (crawled.providers ?? [])
        .filter((p) => p.type === "marketplace")
        .map((p) => p.name);
      signals.push(
        `Orders go through ${names.length ? names.join(", ") : "delivery apps"}; no ordering of its own on the site`,
      );
    }
  }

  const perf = meta.performance;
  if (perf?.source === "pagespeed" && typeof perf.metrics.lcpMs === "number") {
    if (perf.metrics.lcpMs > 2500) {
      signals.push(
        `Slow on mobile: main content loads in ${(perf.metrics.lcpMs / 1000).toFixed(1)}s (Google's target is 2.5s)`,
      );
    }
  }

  if (crawled && retentionMeasured) {
    const retention = crawled.findings.retention_crm;
    const email = findingOk(retention, "email");
    const loyalty = findingOk(retention, "loyalty");
    if (!email && !loyalty) signals.push("No email/SMS signup or loyalty program found");
    else if (!email) signals.push("No email/SMS signup found");
  }

  const rate = meta.reviews?.responseRate;
  if (typeof rate === "number" && rate < 0.3) {
    signals.push(`Replies to ${Math.round(rate * 100)}% of Google reviews`);
  }

  const rating = meta.businessProfile?.metrics.rating;
  const avg = meta.competitors?.avgRating;
  if (
    meta.competitors?.standing === "below" &&
    typeof rating === "number" &&
    typeof avg === "number"
  ) {
    signals.push(
      `Rated below the local average (${rating.toFixed(1)}★ vs ${avg.toFixed(1)}★)`,
    );
  }

  const unmeasured = meta.notMeasured?.length ?? 0;
  if (unmeasured > 0) {
    signals.push(
      `Partial score: ${unmeasured} ${unmeasured === 1 ? "area" : "areas"} couldn't be measured`,
    );
  }

  return {
    score: Math.round(result.totalScore),
    maxScore: result.maxScore,
    rank: meta.competitors?.rank,
    outOf: meta.competitors?.outOf,
    strongest: best ? area(best) : undefined,
    weakest,
    topFix: first ? { title: first.title, detail: first.detail } : undefined,
    signals: signals.slice(0, MAX_SIGNALS),
  };
}
