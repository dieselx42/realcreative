import {
  MAX_TOTAL_SCORE,
  SCORE_CATEGORIES,
} from "@/lib/scoring/categories";
import { RECOMMENDATION_LIBRARY } from "@/lib/scoring/recommendations";
import type { ScannerSignals } from "@/lib/scanner/types";
import type { CategoryScore, Recommendation, ScanResult } from "@/lib/types";

/**
 * Scoring engine.
 *
 * Each category is scored from a real 0..1 signal supplied by a scanner. A
 * category with no signal (the data source failed, the site is built with
 * JavaScript so the crawler saw nothing, no Google listing was found) is NOT
 * given a made-up number: it is flagged `measured: false`, earns no points, and
 * is left out of the total. The total is the measured points scaled to 100, so
 * an honest partial result never reads lower (or higher) just because a data
 * source was down.
 */

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function scoreCategories(signals: ScannerSignals = {}): CategoryScore[] {
  return SCORE_CATEGORIES.map((category) => {
    const signal = signals[category.key];
    if (typeof signal !== "number") {
      return {
        key: category.key,
        label: category.label,
        score: 0,
        maxPoints: category.maxPoints,
        measured: false,
      };
    }
    return {
      key: category.key,
      label: category.label,
      score: Math.round(category.maxPoints * clamp01(signal)),
      maxPoints: category.maxPoints,
      measured: true,
    };
  });
}

/** Points available across the categories that were actually measured. */
export function measuredMaxOf(categories: CategoryScore[]): number {
  return categories
    .filter((c) => c.measured !== false)
    .reduce((sum, c) => sum + c.maxPoints, 0);
}

/** Measured points scaled to a 0..100 total (0 when nothing was measured). */
export function totalOf(categories: CategoryScore[]): number {
  const measuredMax = measuredMaxOf(categories);
  if (measuredMax <= 0) return 0;
  const earned = categories
    .filter((c) => c.measured !== false)
    .reduce((sum, c) => sum + c.score, 0);
  return Math.round((earned / measuredMax) * MAX_TOTAL_SCORE);
}

/**
 * Choose recommendations for the weakest measured categories. Lower
 * percentage-of-max categories surface first, so the "Top 5" naturally targets
 * the biggest gaps. Unmeasured categories are skipped: we don't know they are
 * weak. (These templates are the fallback when Claude is not configured.)
 */
export function buildRecommendations(
  categories: CategoryScore[],
): Recommendation[] {
  const ranked = categories
    .filter((c) => c.measured !== false)
    .sort((a, b) => a.score / a.maxPoints - b.score / b.maxPoints);

  return ranked.map((category, index) => {
    const template = RECOMMENDATION_LIBRARY[category.key];
    return {
      category: category.key,
      title: template.title,
      detail: template.detail,
      priority: index + 1,
    } satisfies Recommendation;
  });
}

/** Run a full scoring pass for a scan request, blending any scanner signals. */
export function generateScanResult(
  scanRequestId: string,
  signals: ScannerSignals = {},
): ScanResult {
  const categories = scoreCategories(signals);

  return {
    scanRequestId,
    totalScore: totalOf(categories),
    maxScore: MAX_TOTAL_SCORE,
    measuredMax: measuredMaxOf(categories),
    categories,
    recommendations: buildRecommendations(categories),
    generatedAt: new Date().toISOString(),
  };
}
