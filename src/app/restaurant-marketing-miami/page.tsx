import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { BRAND } from "@/lib/brand";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find((g) => g.path === "/restaurant-marketing-miami")!;

export const metadata: Metadata = pageMetadata(page);

export default function MiamiMarketingPage() {
  return (
    <ContentPage
      page={page}
      heading="Restaurant Marketing in Miami: A Local Guide for Owners"
      lead="Miami is a bilingual, neighborhood-by-neighborhood, visitor-heavy dining market, and that changes how restaurants get found. This guide covers the local details that general restaurant marketing advice leaves out."
    >
      <p>
        The fundamentals still apply: a complete{" "}
        <Link href="/google-business-profile-for-restaurants">
          Google Business Profile
        </Link>
        , a fast website with a real menu page, and a steady flow of reviews.
        Our <Link href="/restaurant-seo">restaurant SEO guide</Link> covers them.
        This page is about what is different in Miami.
      </p>

      <h2>Think in neighborhoods</h2>
      <p>
        Guests rarely search for &ldquo;Miami restaurant.&rdquo; They search for
        a place they are in or heading to: Wynwood, Brickell, Coral Gables,
        Little Havana, Coconut Grove, Miami Beach, Doral and Kendall, to name a
        few. Mention your neighborhood naturally on your homepage, your menu
        page, your Google Business Profile description and your photo captions.
        If you run more than one location, give each its own page with its own
        address, hours, phone number and map.
      </p>

      <h2>Reach guests in English and in Spanish</h2>
      <p>
        Many Miami diners search in Spanish, in English or in both, depending on
        the dish and the moment. If your guests speak Spanish, offer your menu
        and your key pages, such as hours, location and ordering, in Spanish
        too. Use natural wording written or reviewed by a native speaker, not
        raw machine translation. Reply to reviews in the language the guest
        used, and keep dish names consistent between languages so people can
        match what they read to what they see.
      </p>

      <h2>Win the visitor</h2>
      <p>
        Visitors choose from their phones, usually in Google Maps or Apple
        Maps. They don&rsquo;t know the neighborhood, so they lean on photos,
        stars and recent reviews. Make sure your hours are accurate, your menu
        shows prices, your photos are current, and reservations and ordering
        are one tap away. Claim your{" "}
        <a
          href="https://businessconnect.apple.com"
          target="_blank"
          rel="noopener"
        >
          Apple Business Connect
        </a>{" "}
        listing as well as your Google profile.
      </p>

      <h2>Plan around the Miami calendar</h2>
      <ul>
        <li>
          <strong>Peak weeks.</strong> Events such as Art Basel and the South
          Beach Wine &amp; Food Festival bring crowds. Update hours, add a
          reservation link and post about your plans ahead of time.
        </li>
        <li>
          <strong>Miami Spice.</strong> The annual prix-fixe promotion in late
          summer is a chance to introduce your food at a set price. Check the
          current program details before you commit.
        </li>
        <li>
          <strong>Hurricane season.</strong> From June to November, keep a plan
          for closures and update your Google profile, website and social
          channels the moment you change hours.
        </li>
      </ul>

      <h2>Earn local mentions and links</h2>
      <p>
        Local press and community sites tell Google your restaurant is a real,
        known place. Pitch neighborhood and city food writers with something
        specific, such as a new menu, a chef or an event. Join your neighborhood
        or business association, sponsor a local event and ask partners such as
        nearby hotels, offices and venues to link to you.
      </p>

      <h2>Get found for what you really are</h2>
      <p>
        Miami has every cuisine, so say yours precisely. &ldquo;Cuban
        restaurant in Little Havana&rdquo; and &ldquo;Peruvian ceviche in
        Brickell&rdquo; tell Google and guests much more than
        &ldquo;restaurant.&rdquo; Use that wording in your page titles, headings
        and Google categories.
      </p>

      <h2>Want a second pair of eyes?</h2>
      <p>
        <a href={BRAND.parent.url} target="_blank" rel="noopener">
          {BRAND.parent.name}
        </a>{" "}
        is a Miami marketing agency and the team behind this free tool. Start
        with your <Link href="/#score">free Restaurant Score</Link>, and if you
        want help acting on it, ask for a free growth review from the results
        page.
      </p>
    </ContentPage>
  );
}
