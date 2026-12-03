import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { SCORE_CATEGORIES } from "@/lib/scoring/categories";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find((g) => g.path === "/how-we-score")!;

export const metadata: Metadata = pageMetadata(page);

/** What we look at per area, in plain English (kept in step with the scanners). */
const SIGNALS: Record<string, { source: string; checks: string[] }> = {
  website_performance: {
    source: "Google PageSpeed Insights (mobile)",
    checks: [
      "Mobile performance score from Google's Lighthouse test",
      "Largest Contentful Paint, First Contentful Paint, Total Blocking Time and layout shift, shown alongside the score",
    ],
  },
  conversion: {
    source: "A read of your public homepage and up to two menu or order pages",
    checks: [
      "A clear order button or link",
      "A phone number, ideally tap-to-call",
      "A link to your menu",
      "A reservations link (OpenTable, Resy, Tock, SevenRooms or your own)",
    ],
  },
  online_ordering: {
    source: "The links and ordering platforms found on your site",
    checks: [
      "Direct ordering through your own site or a direct-ordering provider (Toast, ChowNow, Square, Olo, Popmenu, BentoBox, Owner.com and others)",
      "Marketplace-only ordering (DoorDash, Uber Eats, Grubhub and similar), which scores lower because of commissions",
    ],
  },
  local_seo: {
    source: "Your Google Business Profile",
    checks: [
      "Profile exists and is claimed",
      "Category, website, address, phone and hours are filled in",
      "A healthy number of photos",
    ],
  },
  reputation: {
    source: "Your Google rating and reviews",
    checks: [
      "Star rating, weighed against how many reviews back it up",
      "Review volume; reply rate and recency are shown as findings when available",
    ],
  },
  retention_crm: {
    source: "A read of your public homepage and subpages",
    checks: [
      "An email signup form or a known email-marketing service",
      "Newsletter or offers wording near a signup",
      "A loyalty or rewards program",
    ],
  },
  brand_content: {
    source: "A read of your public homepage",
    checks: [
      "Real photos on the page",
      "A page description (meta description) and a social share image",
      "Links to your social profiles",
      "Restaurant structured data (schema.org markup)",
    ],
  },
};

export default function HowWeScorePage() {
  return (
    <ContentPage
      page={page}
      heading="How the Restaurant Score Works"
      lead="Your Restaurant Score is a number out of 100 built from seven areas of your online presence. Here is exactly what we look at, where the data comes from, and what we do when we can't see something."
    >
      <p>
        We built the score to answer one question for a restaurant owner: is my
        website and online presence helping or costing me orders? Each of the
        seven areas below is worth a fixed number of points, and the points add
        up to 100.
      </p>

      {SCORE_CATEGORIES.map((c) => {
        const info = SIGNALS[c.key];
        return (
          <section key={c.key}>
            <h2>
              {c.label}{" "}
              <span className="text-base font-semibold text-ink-muted">
                ({c.maxPoints} points)
              </span>
            </h2>
            <p>{c.description}</p>
            {info ? (
              <>
                <p>
                  <strong>Where the data comes from:</strong> {info.source}.
                </p>
                <ul>
                  {info.checks.map((check) => (
                    <li key={check}>{check}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>
        );
      })}

      <h2>What “Not measured” means</h2>
      <p>
        We only score what we can actually see. Sometimes we can&rsquo;t: a
        site built with JavaScript may show a basic scan nothing but an empty
        shell, Google&rsquo;s speed test can time out, and a restaurant may not
        be matched to a Google listing. When that happens we mark the area{" "}
        <strong>Not measured</strong> and calculate your score from the areas
        we did measure, scaled to 100, rather than inventing a number. The
        report tells you which areas were left out and why.
      </p>

      <h2>What we don&rsquo;t do</h2>
      <ul>
        <li>We don&rsquo;t log in to anything or see your sales, POS or analytics data.</li>
        <li>
          We don&rsquo;t read content that only appears after JavaScript runs,
          such as some order buttons added by website builders.
        </li>
        <li>
          We don&rsquo;t guarantee a result. The score is a diagnostic to point
          you to the biggest opportunities, not a prediction of sales.
        </li>
      </ul>

      <h2>About the delivery-commission calculator</h2>
      <p>
        We don&rsquo;t estimate your revenue, because we can&rsquo;t see your
        sales. If your site only offers ordering through delivery apps, your
        report includes a calculator instead. You enter your own monthly
        delivery-app sales, and it multiplies them by a typical commission
        range of 15% to 30% (delivery apps publish tiers in about that range)
        to show what you may be paying. It also shows what you would keep if a
        fifth of those orders moved to your own ordering, after about 3% in
        card fees. The inputs and the math are shown right under the numbers,
        and nothing is shown until you enter your own figure.
      </p>

      <p>
        Ready to see yours? <Link href="/#score">Get your free score</Link>, or
        work through the{" "}
        <Link href="/restaurant-website-checklist">
          restaurant website checklist
        </Link>{" "}
        yourself.
      </p>
    </ContentPage>
  );
}
