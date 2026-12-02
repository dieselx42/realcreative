import "server-only";

import {
  generateAiRecommendations,
  isAiRecommendationsConfigured,
} from "@/lib/recommendations/ai";
import { runBusinessProfileScan } from "@/lib/scanner/business-profile";
import { runCompetitorScan } from "@/lib/scanner/competitors";
import { runCrawlScan } from "@/lib/scanner/crawl";
import { runPerformanceScan } from "@/lib/scanner/performance";
import { runReviewsInsights, type ReviewsInsights } from "@/lib/scanner/reviews";
import { generateScanResult } from "@/lib/scoring/engine";
import { computeRevenueImpact } from "@/lib/scoring/revenue";
import type { CategoryKey } from "@/lib/scoring/categories";
import type { ScannerSignals } from "@/lib/scanner/types";
import type { CrawlFinding, ScanResult, ScanResultMeta } from "@/lib/types";

/** Read whether a labelled crawl finding was detected (ok), by category + label prefix. */
function findingOk(
  findings: Partial<Record<CategoryKey, CrawlFinding[]>>,
  category: CategoryKey,
  labelStartsWith: string,
): boolean {
  const list = findings[category] ?? [];
  const match = list.find((f) =>
    f.label.toLowerCase().startsWith(labelStartsWith.toLowerCase()),
  );
  return Boolean(match?.ok);
}

/**
 * The full scan pipeline, extracted so it can run in two places:
 *   - inline in the /api/scan route (the default / fallback), and
 *   - inside the Trigger.dev background task (src/trigger/scan.ts).
 *
 * Runs the real scanners in parallel, blends their signals into the score,
 * upgrades the recommendations with Claude when configured, and returns the
 * scored result plus diagnostic meta.
 */

export interface ScanPipelineInput {
  scanId: string;
  websiteUrl: string;
  businessName?: string;
  city?: string;
}

export interface ScanPipelineOutput {
  result: ScanResult;
  meta: ScanResultMeta;
}

function isMeasured(
  categories: { key: CategoryKey; measured?: boolean }[],
  key: CategoryKey,
): boolean {
  return categories.find((c) => c.key === key)?.measured !== false;
}

const WEBSITE_CATEGORIES: CategoryKey[] = [
  "conversion",
  "online_ordering",
  "retention_crm",
  "brand_content",
];

/** Plain-English reason for each category that no scanner could measure. */
function describeNotMeasured(
  categories: ScanResult["categories"],
  errors: {
    performanceError?: string;
    crawlError?: string;
    businessError?: string;
    crawlReasons?: Partial<Record<CategoryKey, string>>;
  },
): NonNullable<ScanResultMeta["notMeasured"]> {
  const reasons: NonNullable<ScanResultMeta["notMeasured"]> = [];
  for (const category of categories) {
    if (category.measured !== false) continue;
    let reason: string;
    if (errors.crawlReasons?.[category.key]) {
      reason = errors.crawlReasons[category.key] as string;
    } else if (category.key === "website_performance") {
      reason = errors.performanceError
        ? "Google's mobile speed test didn't finish for this site, so we left speed out rather than guess."
        : "We couldn't run a mobile speed test on this site.";
    } else if (WEBSITE_CATEGORIES.includes(category.key)) {
      reason = /javascript|too little/i.test(errors.crawlError ?? "")
        ? "This site builds its pages with JavaScript, so a basic scan can't see its buttons, links or photos. Your team can run a full check."
        : "We couldn't read this website's pages, so this area wasn't scored.";
    } else {
      reason = /no business name/i.test(errors.businessError ?? "")
        ? "We need your restaurant's name to look up its Google listing."
        : "We couldn't match this restaurant to a Google Business Profile, so this area wasn't scored.";
    }
    reasons.push({ category: category.key, reason });
  }
  return reasons;
}

export async function runScanPipeline(
  input: ScanPipelineInput,
): Promise<ScanPipelineOutput> {
  const { scanId, websiteUrl, businessName, city } = input;

  const [performance, crawl, business] = await Promise.all([
    runPerformanceScan(websiteUrl),
    runCrawlScan(websiteUrl),
    runBusinessProfileScan({ websiteUrl, businessName, city }),
  ]);

  const signals: ScannerSignals = {
    ...(performance.signal === null
      ? {}
      : { website_performance: performance.signal }),
    ...crawl.signals,
    ...business.signals,
  };

  const result = generateScanResult(scanId, signals);

  // Say plainly why any category could not be measured, instead of inventing a
  // score for it. The reasons are shown on the report and given to Claude.
  const notMeasured = describeNotMeasured(result.categories, {
    performanceError: performance.error,
    crawlError: crawl.error,
    businessError: business.error,
    crawlReasons: crawl.unmeasured,
  });

  // Competitor benchmarking and the reviews lookup both depend on the matched
  // business, so they run after the business-profile scan (in parallel).
  const reviewsBudgetMs = Number(process.env.REVIEWS_BUDGET_MS) || undefined;
  const [competitor, reviews] = await Promise.all([
    runCompetitorScan({
      city,
      category: business.matched?.category,
      rating: business.metrics.rating,
      reviews: business.metrics.reviews,
      businessName,
      websiteUrl,
    }),
    business.matched?.cid || business.matched?.placeId
      ? runReviewsInsights({
          cid: business.matched?.cid,
          placeId: business.matched?.placeId,
          budgetMs: reviewsBudgetMs,
        })
      : Promise.resolve<ReviewsInsights>({
          source: "unavailable",
          error: "No matched business to look up reviews",
        }),
  ]);

  // Surface review-response + recency as reputation findings when available.
  if (reviews.source === "dataforseo" && business.findings.reputation) {
    if (typeof reviews.responseRate === "number") {
      business.findings.reputation.push({
        label: `Responds to ${Math.round(reviews.responseRate * 100)}% of reviews`,
        ok: reviews.responseRate >= 0.3,
      });
    }
    if (typeof reviews.mostRecentDaysAgo === "number") {
      business.findings.reputation.push({
        label:
          reviews.mostRecentDaysAgo <= 30
            ? "Recent reviews"
            : `Last review ${reviews.mostRecentDaysAgo}d ago`,
        ok: reviews.mostRecentDaysAgo <= 30,
      });
    }
  }

  // Revenue framing is a pure calc from what the scanners already found.
  const revenue = computeRevenueImpact({
    reviews: business.metrics.reviews,
    hasDirectOrdering: findingOk(crawl.findings, "online_ordering", "Direct"),
    hasMarketplace: findingOk(crawl.findings, "online_ordering", "Marketplace"),
    hasEmailCapture: findingOk(crawl.findings, "retention_crm", "Email"),
    hasLoyalty: findingOk(crawl.findings, "retention_crm", "Loyalty"),
    lcpMs: performance.metrics.lcpMs,
    orderingMeasured: isMeasured(result.categories, "online_ordering"),
    retentionMeasured: isMeasured(result.categories, "retention_crm"),
  });

  let recommendationSource: "claude" | "template" = "template";
  let recommendationError: string | undefined;
  if (isAiRecommendationsConfigured()) {
    const aiRecs = await generateAiRecommendations({
      businessName,
      city,
      websiteUrl,
      categories: result.categories.filter((c) => c.measured !== false),
      findings: {
        notMeasured: notMeasured.map((n) => ({
          category: n.category,
          reason: n.reason,
        })),
        performance: { source: performance.source, metrics: performance.metrics },
        crawl: {
          source: crawl.source,
          findings: crawl.findings,
          orderingProviders: crawl.providers,
        },
        googleBusinessProfile: {
          source: business.source,
          metrics: business.metrics,
          findings: business.findings,
        },
        reviewEngagement:
          reviews.source === "dataforseo"
            ? {
                responseRatePct:
                  typeof reviews.responseRate === "number"
                    ? Math.round(reviews.responseRate * 100)
                    : undefined,
                respondedOfSampled: `${reviews.responded ?? 0}/${reviews.sampled ?? 0}`,
                mostRecentDaysAgo: reviews.mostRecentDaysAgo,
              }
            : undefined,
        localCompetitors:
          competitor.source === "dataforseo"
            ? {
                avgRating: competitor.avgRating,
                avgReviews: competitor.avgReviews,
                yourRank: competitor.rank,
                outOf: competitor.outOf,
                standing: competitor.standing,
              }
            : undefined,
        estimatedRevenueOpportunity: {
          monthlyLow: revenue.totalMonthlyLow,
          monthlyHigh: revenue.totalMonthlyHigh,
          opportunities: revenue.opportunities.map((o) => ({
            label: o.label,
            monthlyLow: o.monthlyLow,
            monthlyHigh: o.monthlyHigh,
          })),
        },
      },
    });
    if (aiRecs.recommendations) {
      result.recommendations = aiRecs.recommendations;
      recommendationSource = "claude";
    } else {
      recommendationError = aiRecs.error;
    }
  }

  const meta: ScanResultMeta = {
    notMeasured: notMeasured.length > 0 ? notMeasured : undefined,
    recommendations: { source: recommendationSource, error: recommendationError },
    performance: {
      source: performance.source,
      error: performance.error,
      metrics: performance.metrics,
    },
    crawl: {
      source: crawl.source,
      error: crawl.error,
      findings: crawl.findings,
      providers: crawl.providers,
      pagesCrawled: crawl.pagesCrawled,
    },
    businessProfile: {
      source: business.source,
      error: business.error,
      metrics: business.metrics,
      findings: business.findings,
      query: business.query,
    },
    reviews:
      reviews.source === "dataforseo"
        ? {
            responseRate: reviews.responseRate,
            responded: reviews.responded,
            sampled: reviews.sampled,
            mostRecentDaysAgo: reviews.mostRecentDaysAgo,
          }
        : undefined,
    competitors:
      competitor.source === "dataforseo"
        ? {
            competitors: competitor.competitors,
            avgRating: competitor.avgRating,
            avgReviews: competitor.avgReviews,
            rank: competitor.rank,
            outOf: competitor.outOf,
            standing: competitor.standing,
            categoryLabel: competitor.categoryLabel,
          }
        : undefined,
    revenue,
  };

  return { result, meta };
}
