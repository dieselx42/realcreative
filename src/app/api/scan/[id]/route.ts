import { NextResponse } from "next/server";

import { clientIp, rateLimit } from "@/lib/rate-limit";
import { runScanPipeline } from "@/lib/scan/run";
import { verifyScanPass } from "@/lib/scan-pass";
import {
  countScanRequestsSince,
  getScanRequest,
  getStoredScanResult,
  saveScanResult,
} from "@/lib/store";
import { isTriggerConfigured } from "@/lib/trigger";
import { isPublicHttpUrl } from "@/lib/url-safety";

/** Fresh scans allowed per client per window (best-effort, per instance). */
const SCANS_PER_WINDOW = 15;
const SCAN_WINDOW_MS = 60 * 60 * 1000;

/**
 * Hard ceiling on scans started in any rolling 24 hours, across all visitors:
 * a spend backstop that holds even if someone defeats the bot check. Override
 * with MAX_SCANS_PER_DAY.
 */
const DEFAULT_MAX_SCANS_PER_DAY = 400;
function maxScansPerDay(): number {
  const configured = Number(process.env.MAX_SCANS_PER_DAY);
  return Number.isFinite(configured) && configured > 0
    ? configured
    : DEFAULT_MAX_SCANS_PER_DAY;
}

/**
 * PageSpeed Insights runs a full Lighthouse audit server-side and often takes
 * 10-25s. When scanning inline, Vercel serverless functions default to a 10s
 * timeout (Hobby), which would kill the scan before it returns. Raise the
 * ceiling. (Hobby allows up to 60s.)
 */
export const maxDuration = 60;

/** How long to wait for the background job before self-healing with an inline scan. */
const BACKGROUND_GRACE_MS = 90_000;

/**
 * Returns the scored result for a scan.
 *
 * Three paths, in order:
 *   1. A completed result is already persisted (e.g. by the Trigger.dev
 *      background job) → return it.
 *   2. Trigger.dev is configured and the scan is still recent → the background
 *      job is presumably running; return {status:"processing"} so the results
 *      page keeps polling.
 *   3. Otherwise → run the scan inline (the default when Trigger.dev is not
 *      configured, and a self-heal if a background job never completed),
 *      persist it when possible, and return it.
 *
 * The response includes a `meta` block describing where each real signal came
 * from (open this route directly in a browser to inspect it).
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  const url = new URL(request.url);
  const scanRequest = await getScanRequest(params.id);
  const websiteUrl = scanRequest?.websiteUrl ?? url.searchParams.get("u");
  const businessName = url.searchParams.get("n") ?? undefined;
  const city = url.searchParams.get("c") ?? undefined;

  if (!websiteUrl) {
    return NextResponse.json(
      { error: "Unknown scan and no website URL provided." },
      { status: 404 },
    );
  }

  // The scanner fetches this URL server-side: only ever the public internet.
  if (!isPublicHttpUrl(websiteUrl)) {
    return NextResponse.json(
      { error: "That doesn't look like a public website address." },
      { status: 400 },
    );
  }

  // 1. Already-persisted result (background job finished, or a prior inline run).
  const stored = await getStoredScanResult(params.id);
  if (stored) {
    return NextResponse.json({
      status: "completed",
      ...stored.result,
      meta: stored.meta,
    });
  }

  // A fresh scan spends paid API credits, so it only runs for a request that
  // came through the form (signed pass), never for a bare /api/scan/<id>?u=…
  // call. Stored results above are free and need no pass.
  if (!verifyScanPass(url.searchParams.get("p"), params.id, websiteUrl)) {
    return NextResponse.json(
      {
        error:
          "This scan link has expired. Please start a new scan from the home page.",
      },
      { status: 403 },
    );
  }

  // 2. Background job in flight — tell the client to keep polling.
  if (isTriggerConfigured() && scanRequest) {
    const ageMs = Date.now() - new Date(scanRequest.createdAt).getTime();
    if (ageMs < BACKGROUND_GRACE_MS) {
      return NextResponse.json({ status: "processing" }, { status: 202 });
    }
    // Fell through the grace window — the job likely failed; self-heal below.
  }

  // 3. Run inline (default / fallback), persist when a database is configured.
  // Each fresh scan spends paid API credits (DataForSEO, Claude, PageSpeed), so
  // throttle per client. Cached/stored results above are free and never counted.
  const limit = rateLimit(
    `scan:${clientIp(request)}`,
    SCANS_PER_WINDOW,
    SCAN_WINDOW_MS,
  );
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many scans. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  const startedToday = await countScanRequestsSince(
    new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  );
  if (startedToday !== null && startedToday > maxScansPerDay()) {
    console.error(`Daily scan cap reached (${startedToday} started in 24h)`);
    return NextResponse.json(
      {
        error:
          "We're running a lot of scans right now. Please try again in a few hours.",
      },
      { status: 503, headers: { "Retry-After": "3600" } },
    );
  }

  const { result, meta } = await runScanPipeline({
    scanId: params.id,
    websiteUrl,
    businessName,
    city,
  });

  // If neither the crawler nor PageSpeed could load the site, every website
  // category would be a placeholder. Don't present that as a real score (and
  // don't store it): most often the address is mistyped or the site is down.
  if (
    meta.crawl?.source === "unavailable" &&
    meta.performance?.source === "unavailable"
  ) {
    return NextResponse.json(
      {
        error:
          "We couldn't load that website. Please double-check the address and try again.",
      },
      { status: 422 },
    );
  }

  try {
    await saveScanResult(params.id, { result, meta });
  } catch (error) {
    console.error("Failed to persist inline scan result", error);
  }

  return NextResponse.json({ status: "completed", ...result, meta });
}
