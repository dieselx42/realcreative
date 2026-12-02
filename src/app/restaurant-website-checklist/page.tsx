import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { WebsiteChecklist } from "@/components/WebsiteChecklist";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find((g) => g.path === "/restaurant-website-checklist")!;

export const metadata: Metadata = pageMetadata(page);

export default function ChecklistPage() {
  return (
    <ContentPage
      page={page}
      heading="Restaurant Website Checklist: Everything Your Site Needs"
      lead="Work through this checklist on your own site in about ten minutes. It covers the seven areas that decide whether a visitor becomes a guest: speed, conversion, ordering, local SEO, reviews, retention and brand. No email needed."
    >
      <p>
        A good-looking website isn&rsquo;t the same as a website that brings in
        orders. The items below are the practical basics we look for when we
        audit restaurant sites. Tick them off as you go, and fix the unchecked
        ones from the top down: speed and ordering usually pay back first.
      </p>
      <p>
        Want it done for you? The{" "}
        <Link href="/#score">free Restaurant Score</Link> checks many of these
        automatically and shows how you compare with nearby restaurants. See{" "}
        <Link href="/how-we-score">how we score</Link> for exactly what it
        measures.
      </p>

      <WebsiteChecklist />

      <h2>What to fix first</h2>
      <p>
        If you only have an hour, start here: make sure your Google Business
        Profile is claimed and accurate, get your homepage loading fast on a
        phone, put a clear ordering or reservation button above the fold, and
        add an email or SMS signup. Those four changes touch the most guests
        for the least effort. Then work on reviews and photos steadily over the
        following weeks.
      </p>
      <p>
        For the bigger picture, read our{" "}
        <Link href="/restaurant-seo">restaurant SEO guide</Link> and{" "}
        <Link href="/increase-restaurant-sales">
          nine ways to increase restaurant sales
        </Link>
        .
      </p>
    </ContentPage>
  );
}
