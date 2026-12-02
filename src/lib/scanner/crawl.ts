import "server-only";

import { load } from "cheerio";

import type { CategoryKey } from "@/lib/scoring/categories";
import type { Scanner, ScanContext, ScannerSignals } from "@/lib/scanner/types";

/**
 * Crawl scanner: fetches the homepage (and its menu / order subpages) and parses
 * them with Cheerio to derive signals for Conversion, Online Ordering,
 * Retention/CRM, and Brand/Content — plus the specific ordering provider(s) in
 * use (Toast, ChowNow, DoorDash, …).
 *
 * Cheerio (not a headless browser) keeps this lightweight and serverless-
 * friendly. The trade-off is it sees server-rendered HTML only; a fully client-
 * rendered SPA may expose little. When the page looks unanalyzable we return no
 * signal so the engine falls back to deterministic scoring rather than unfairly
 * penalizing the site.
 *
 * TODO: For JS-heavy sites, upgrade to a Playwright render (behind a background
 *   job) and reuse the same detection heuristics below.
 */

const DEFAULT_TIMEOUT_MS = 12_000;
const MAX_SUBPAGES = 2; // menu / order pages fetched in addition to the homepage
// Use a real browser UA: many restaurant sites (Squarespace/Wix/Cloudflare)
// serve a 403 or a JS challenge to unknown bot user-agents, which would make
// the crawl come back empty. A standard Chrome UA gets the real HTML.
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const BROWSER_HEADERS: Record<string, string> = {
  "user-agent": USER_AGENT,
  accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "accept-language": "en-US,en;q=0.9",
  "upgrade-insecure-requests": "1",
  "sec-ch-ua": '"Chromium";v="126", "Google Chrome";v="126", "Not.A/Brand";v="24"',
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": '"Windows"',
  "sec-fetch-dest": "document",
  "sec-fetch-mode": "navigate",
  "sec-fetch-site": "none",
  "sec-fetch-user": "?1",
};

/**
 * Known online-ordering providers, matched against link hrefs (and page HTML)
 * by domain — not arbitrary page text — to avoid false positives like "square"
 * in "Times Square". `direct` = first-party / commission-light; `marketplace` =
 * aggregator that owns the customer and charges high commission.
 */
interface Provider {
  name: string;
  type: "direct" | "marketplace";
  match: string[];
  /**
   * Website-builder platforms (BentoBox, Popmenu, Square Online, SpotOn) host
   * thousands of sites that have no ordering at all, and their domains show up
   * in assets, "powered by" footers and gift-card links. For these, only a
   * real link with ordering wording counts — not the domain appearing anywhere
   * in the page.
   */
  needsOrderLink?: boolean;
}

/**
 * Match a provider domain only at a hostname boundary, so "olo.com" matches
 * "order.olo.com" but not "pizzapolo.com", and "clover.com" not "fourleafclover.com".
 */
function domainRegex(domain: string): RegExp {
  return new RegExp(`(?<![a-z0-9-])${domain.replace(/\./g, "\\.")}`, "i");
}

const PROVIDERS: Provider[] = [
  { name: "Toast", type: "direct", match: ["toasttab.com", "toast.site"] },
  { name: "ChowNow", type: "direct", match: ["chownow.com"] },
  { name: "Square", type: "direct", match: ["square.site", "squareup.com"], needsOrderLink: true },
  { name: "Olo", type: "direct", match: ["olo.com"] },
  { name: "Popmenu", type: "direct", match: ["popmenu.com"], needsOrderLink: true },
  { name: "BentoBox", type: "direct", match: ["getbento.com"], needsOrderLink: true },
  { name: "SpotOn", type: "direct", match: ["spoton.com"], needsOrderLink: true },
  { name: "Menufy", type: "direct", match: ["menufy.com"] },
  { name: "Clover", type: "direct", match: ["clover.com"] },
  { name: "Flipdish", type: "direct", match: ["flipdish.com"] },
  { name: "Owner.com", type: "direct", match: ["order.online"] },
  { name: "DoorDash", type: "marketplace", match: ["doordash.com"] },
  { name: "Uber Eats", type: "marketplace", match: ["ubereats.com"] },
  { name: "Grubhub", type: "marketplace", match: ["grubhub.com", "seamless.com"] },
  { name: "Postmates", type: "marketplace", match: ["postmates.com"] },
  { name: "Slice", type: "marketplace", match: ["slicelife.com"] },
];

export interface CrawlFinding {
  label: string;
  ok: boolean;
}

export interface DetectedProvider {
  name: string;
  type: "direct" | "marketplace";
}

export interface CrawlScan {
  signals: ScannerSignals;
  /** Human-readable detected features per category, for display / debugging. */
  findings: Partial<Record<CategoryKey, CrawlFinding[]>>;
  source: "crawl" | "unavailable";
  error?: string;
  /** Ordering providers detected across the crawled pages. */
  providers?: DetectedProvider[];
  /** How many pages were fetched (homepage + subpages). */
  pagesCrawled?: number;
  /** Categories this crawl could not judge, with a plain-English reason. */
  unmeasured?: Partial<Record<CategoryKey, string>>;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

interface RunOptions {
  timeoutMs?: number;
}

async function fetchHtml(
  url: string,
  timeoutMs: number,
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: BROWSER_HEADERS,
      next: { revalidate: 300 },
    });
    if (!response.ok) return null;
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("html")) return null;
    return await response.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function runCrawlScan(
  websiteUrl: string,
  options: RunOptions = {},
): Promise<CrawlScan> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS } = options;

  const homeHtml = await fetchHtml(websiteUrl, timeoutMs);
  if (homeHtml === null) {
    return unavailable("Could not fetch the homepage");
  }

  const $home = load(homeHtml);

  // Follow the menu / order links to catch ordering CTAs and providers that
  // live on a subpage rather than the homepage — a common restaurant pattern.
  const subUrls = findSubpageUrls($home, websiteUrl).slice(0, MAX_SUBPAGES);
  const subHtmls = (
    await Promise.all(subUrls.map((u) => fetchHtml(u, timeoutMs)))
  ).filter((h): h is string => h !== null);

  return analyze(homeHtml, subHtmls, websiteUrl);
}

/** Same-origin links that look like a menu or ordering page. */
function findSubpageUrls($: ReturnType<typeof load>, base: string): string[] {
  let origin: string;
  try {
    origin = new URL(base).origin;
  } catch {
    return [];
  }
  const seen = new Set<string>();
  const urls: string[] = [];
  $("a").each((_, el) => {
    const href = $(el).attr("href") ?? "";
    const text = $(el).text().trim().toLowerCase();
    if (!/menu|order/.test(href.toLowerCase()) && !/menu|order/.test(text)) return;
    let abs: URL;
    try {
      abs = new URL(href, base);
    } catch {
      return;
    }
    if (abs.origin !== origin) return; // stay on-site
    abs.hash = "";
    const key = abs.toString();
    if (key === base || key === `${base}/` || seen.has(key)) return;
    seen.add(key);
    urls.push(key);
  });
  return urls;
}

const FOOD_SCHEMA_TYPES = new Set([
  "restaurant",
  "foodestablishment",
  "fastfoodrestaurant",
  "cafeorcoffeeshop",
  "barorpub",
  "bakery",
  "icecreamshop",
  "brewery",
  "winery",
  "distillery",
]);

/** Does this JSON-LD block declare a food-business @type (anywhere in the graph)? */
function jsonLdHasFoodType(raw: string): boolean {
  const visit = (node: unknown): boolean => {
    if (Array.isArray(node)) return node.some(visit);
    if (!node || typeof node !== "object") return false;
    const obj = node as Record<string, unknown>;
    const types = ([] as unknown[]).concat(obj["@type"] ?? []);
    if (types.some((t) => typeof t === "string" && FOOD_SCHEMA_TYPES.has(t.toLowerCase()))) {
      return true;
    }
    return Object.values(obj).some((v) => typeof v === "object" && visit(v));
  };
  try {
    return visit(JSON.parse(raw));
  } catch {
    // Malformed JSON-LD: fall back to a strict @type pattern.
    return /"@type"\s*:\s*"(restaurant|foodestablishment)"/i.test(raw);
  }
}

/** A link to this site's own /order or /order-online page (not a third party's). */
function isOwnOrderPath(href: string, base: string): boolean {
  try {
    const target = new URL(href, base);
    const site = new URL(base);
    const bare = (h: string) => h.replace(/^www\./i, "").toLowerCase();
    const targetHost = bare(target.hostname);
    const siteHost = bare(site.hostname);
    // order.example.com / orders.example.com / ordering.example.com
    if (
      targetHost !== siteHost &&
      targetHost.endsWith(`.${siteHost}`) &&
      /^(order|orders|ordering|online-order|eat)\./.test(targetHost)
    ) {
      return true;
    }
    if (targetHost !== siteHost) return false;
    // /order, /order-online, /order-now, /ordering, /order/build ...
    return /^\/(order(s|ing)?(-online|-now|-pickup|-delivery)?)(\/|$)/i.test(
      target.pathname,
    );
  } catch {
    return false;
  }
}

function unavailable(error: string): CrawlScan {
  return { signals: {}, findings: {}, source: "unavailable", error };
}

interface LinkPair {
  href: string;
  text: string;
}

function collectLinks($: ReturnType<typeof load>): LinkPair[] {
  return $("a")
    .toArray()
    .map((el) => {
      const $el = $(el);
      return {
        href: ($el.attr("href") ?? "").toLowerCase(),
        text: $el.text().trim().toLowerCase(),
      };
    });
}

function analyze(
  homeHtml: string,
  subHtmls: string[],
  websiteUrl: string,
): CrawlScan {
  const $ = load(homeHtml); // page-level signals come from the homepage

  // Links + raw HTML are aggregated across all crawled pages so ordering CTAs /
  // providers on a menu or order subpage are not missed.
  const allHtmlLower = [homeHtml, ...subHtmls].join(" \n ").toLowerCase();
  const links: LinkPair[] = [
    ...collectLinks($),
    ...subHtmls.flatMap((h) => collectLinks(load(h))),
  ];
  const linkMatches = (re: RegExp) =>
    links.some((l) => re.test(l.href) || re.test(l.text));

  // Visible text only: cheerio's .text() would also include <script> and <style>
  // contents (analytics config, widget JSON...), which caused false matches such
  // as an "Order CTA" that no visitor can see.
  const $visible = load(homeHtml);
  $visible("script, style, noscript, template").remove();
  const bodyText = $visible("body").text().replace(/\s+/g, " ").trim();
  const lowerHtml = homeHtml.toLowerCase();

  // If the homepage is essentially empty (likely a client-rendered SPA shell),
  // don't score it — return no signal so the engine falls back.
  // Sites built with JavaScript (Wix/Squarespace-style apps, React shells)
  // return an almost-empty page to a plain fetch: a handful of links, no photos,
  // little text. Scoring that as "no order button, no photos, no menu" would be
  // wrong, so treat it as unreadable and let the report say so.
  const shellImages = $("img").length;
  if (
    (bodyText.length < 200 && links.length < 3) ||
    (links.length < 6 && shellImages < 2 && bodyText.length < 1500)
  ) {
    return unavailable(
      "Page had too little server-rendered content to analyze (built with JavaScript)",
    );
  }

  // --- Ordering providers -------------------------------------------------
  // A provider is detected if any of its domains appears in a link href or
  // anywhere in the page HTML (widgets often inject an iframe/script).
  const detected: DetectedProvider[] = [];
  const orderWording = /order|pickup|pick-up|takeout|take-out|delivery|checkout/;
  for (const p of PROVIDERS) {
    const hit = p.match.some((d) => {
      const re = domainRegex(d);
      if (p.needsOrderLink) {
        return links.some(
          (l) => re.test(l.href) && (orderWording.test(l.href) || orderWording.test(l.text)),
        );
      }
      return links.some((l) => re.test(l.href)) || re.test(allHtmlLower);
    });
    if (hit) detected.push({ name: p.name, type: p.type });
  }
  // A website-builder platform (BentoBox, Popmenu, ...) is on the page, but no
  // ordering link is in the HTML we can see. These platforms add their order
  // buttons with JavaScript, so we can't tell whether ordering exists.
  const builderPlatforms = PROVIDERS.filter(
    (p) =>
      p.needsOrderLink &&
      !detected.some((d) => d.name === p.name) &&
      p.match.some((d) => domainRegex(d).test(allHtmlLower)),
  ).map((p) => p.name);
  const directProviders = detected.filter((p) => p.type === "direct");
  const marketplaceProviders = detected.filter((p) => p.type === "marketplace");

  // --- Detections ---------------------------------------------------------
  const hasOrderCta =
    linkMatches(/order\s*(online|now|here|food)|\border\b/) ||
    /order online|order now/.test(bodyText.toLowerCase());
  const hasPhone =
    $('a[href^="tel:"]').length > 0 || /\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(bodyText);
  const hasMenu = linkMatches(/\bmenu\b/);
  const hasReservation = linkMatches(
    /\breservations?\b|\breserve\b|opentable\.|resy\.com|exploretock\.com|\btock\b|sevenrooms\.|book\s*(a\s*)?table/,
  );

  // Direct ordering: a known direct provider, or a self-hosted /order path.
  const hasOrderPath = links.some((l) => isOwnOrderPath(l.href, websiteUrl));
  const directOrder = directProviders.length > 0 || hasOrderPath;
  const marketplaceOrder = marketplaceProviders.length > 0;

  const hasEmailInput = $('input[type="email"]').length > 0;
  // Requires newsletter-style wording. A bare "sign up" / "subscribe" also
  // appears on account, delivery-app and gift-card links, so it isn't enough.
  const hasSignupContext =
    /newsletter|mailing list|email list|email updates|join (our )?(list|club|email|vip)|stay in the loop|(sign\s*up|subscribe) (for|to) (our |the )?(news|email|updates|offers|specials|deals|rewards)/.test(
      bodyText.toLowerCase(),
    );
  const hasEsp = /mailchimp|klaviyo|constantcontact|list-manage|mc-embedded/.test(
    lowerHtml,
  );
  const hasLoyalty = /loyalty|rewards|earn points|punch card/.test(
    bodyText.toLowerCase(),
  );

  const imageCount = $("img").length;
  const hasMetaDescription =
    ($('meta[name="description"]').attr("content") ?? "").trim().length > 0;
  const hasOgImage = $('meta[property="og:image"]').length > 0;
  const hasSocial = linkMatches(/instagram\.com|facebook\.com|tiktok\.com/);
  const hasSchema = $('script[type="application/ld+json"]')
    .toArray()
    .some((el) => jsonLdHasFoodType($(el).text()));

  // --- Scoring per category (0..1) ---------------------------------------
  // On builder platforms that add order buttons with JavaScript we can't see
  // whether an order button exists, so we don't penalise its absence.
  const orderingUnknown =
    !directOrder &&
    !marketplaceOrder &&
    !hasOrderCta &&
    builderPlatforms.length > 0;

  const conversion = clamp01(
    orderingUnknown
      ? ((hasPhone ? 0.2 : 0) + (hasMenu ? 0.2 : 0) + (hasReservation ? 0.2 : 0)) / 0.6
      : (hasOrderCta ? 0.4 : 0) +
          (hasPhone ? 0.2 : 0) +
          (hasMenu ? 0.2 : 0) +
          (hasReservation ? 0.2 : 0),
  );

  const onlineOrdering = clamp01(
    directOrder ? 1 : marketplaceOrder ? 0.55 : hasOrderCta ? 0.4 : 0.12,
  );

  const retention = clamp01(
    (hasEmailInput || hasEsp ? 0.6 : 0) +
      (hasSignupContext ? 0.25 : 0) +
      (hasLoyalty ? 0.25 : 0) || 0.1,
  );

  const brand = clamp01(
    Math.min(imageCount, 8) / 8 * 0.4 +
      (hasMetaDescription ? 0.15 : 0) +
      (hasOgImage ? 0.15 : 0) +
      (hasSocial ? 0.15 : 0) +
      (hasSchema ? 0.15 : 0),
  );

  const signals: ScannerSignals = {
    conversion,
    retention_crm: retention,
    brand_content: brand,
  };
  if (!orderingUnknown) signals.online_ordering = onlineOrdering;

  const directLabel = directProviders.length
    ? `Direct: ${directProviders.map((p) => p.name).join(", ")}`
    : "Direct ordering";
  const marketplaceLabel = marketplaceProviders.length
    ? `Marketplace: ${marketplaceProviders.map((p) => p.name).join(", ")}`
    : "Marketplace";

  const findings: Partial<Record<CategoryKey, CrawlFinding[]>> = {
    conversion: [
      ...(orderingUnknown ? [] : [{ label: "Order CTA", ok: hasOrderCta }]),
      { label: "Phone", ok: hasPhone },
      { label: "Menu link", ok: hasMenu },
      { label: "Reservations", ok: hasReservation },
    ],
    online_ordering: [
      { label: directLabel, ok: directOrder },
      { label: marketplaceLabel, ok: marketplaceOrder },
    ],
    retention_crm: [
      { label: "Email capture", ok: hasEmailInput || hasEsp || hasSignupContext },
      { label: "Loyalty / rewards", ok: hasLoyalty },
    ],
    brand_content: [
      { label: `${imageCount} photos`, ok: imageCount >= 6 },
      { label: "Social links", ok: hasSocial },
      { label: "Schema markup", ok: hasSchema },
      { label: "Meta description", ok: hasMetaDescription },
    ],
  };

  void websiteUrl;

  let unmeasured: CrawlScan["unmeasured"];
  if (orderingUnknown) {
    delete findings.online_ordering;
    unmeasured = {
      online_ordering: `This site is built on ${builderPlatforms.join(
        " / ",
      )}, which adds its order buttons with JavaScript, so a basic scan can't tell whether online ordering is set up.`,
    };
  }

  return {
    signals,
    findings,
    source: "crawl",
    providers: detected,
    pagesCrawled: 1 + subHtmls.length,
    unmeasured,
  };
}

/** Adapter to the generic Scanner interface used by the orchestrator. */
export const crawlScanner: Scanner = {
  name: "crawl",
  async run({ websiteUrl }: ScanContext): Promise<ScannerSignals> {
    const { signals } = await runCrawlScan(websiteUrl);
    return signals;
  },
};
