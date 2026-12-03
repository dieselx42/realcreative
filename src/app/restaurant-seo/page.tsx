import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find((g) => g.path === "/restaurant-seo")!;

export const metadata: Metadata = pageMetadata(page);

const SCHEMA_EXAMPLE = `{
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "name": "Casa Maria",
  "servesCuisine": "Cuban",
  "priceRange": "$$",
  "telephone": "+1-305-555-0100",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "123 Example St",
    "addressLocality": "Miami",
    "addressRegion": "FL",
    "postalCode": "33101"
  },
  "openingHoursSpecification": [{
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    "opens": "11:00",
    "closes": "22:00"
  }],
  "menu": "https://www.example.com/menu",
  "acceptsReservations": "true"
}`;

export default function RestaurantSeoPage() {
  return (
    <ContentPage
      page={page}
      heading="Restaurant SEO: The Complete Local Guide for Owners"
      lead="Restaurant SEO is how you show up when someone nearby searches “tacos near me” or “best brunch in Miami.” This guide covers the parts that matter most, in the order we would tackle them."
    >
      <h2>What restaurant SEO really is</h2>
      <p>
        Search engine optimization (SEO) means making it easy for Google to
        understand your restaurant and recommend it. For restaurants that is
        mostly <strong>local SEO</strong>, because people search for food near
        where they are. You can show up in three places: the map results at
        the top of a search, the regular web results, and Google Maps itself.
      </p>
      <p>
        Google says local results are based mainly on three things:{" "}
        <strong>relevance</strong> (how well you match the search),{" "}
        <strong>distance</strong> (how close you are) and{" "}
        <strong>prominence</strong> (how well known and well reviewed you are).
        You can&rsquo;t change distance, but you can improve relevance and
        prominence, and that&rsquo;s what the rest of this guide is about.
      </p>

      <h2>Step 1: Claim and complete your Google Business Profile</h2>
      <p>
        For most restaurants this is the single most valuable SEO task. Your
        profile is what people see in Maps and next to your name in search.
      </p>
      <ul>
        <li>
          <strong>Claim and verify it.</strong> Search your restaurant name and
          look for &ldquo;Claim this business.&rdquo; Unclaimed profiles can be
          edited by others.
        </li>
        <li>
          <strong>Choose a specific primary category</strong> such as
          &ldquo;Italian restaurant&rdquo; or &ldquo;Taco restaurant,&rdquo; then
          add secondary categories that genuinely apply.
        </li>
        <li>
          <strong>Use your real business name.</strong> Stuffing keywords or
          locations into the name is against Google&rsquo;s guidelines and can
          get your profile suspended.
        </li>
        <li>
          <strong>Keep hours accurate</strong>, including holiday and special
          hours, and fill in your phone number and address exactly as they
          appear on your website.
        </li>
        <li>
          <strong>Add your menu, ordering and reservation links</strong> so
          guests can act without leaving Google.
        </li>
        <li>
          <strong>Add photos regularly:</strong> food, interior, exterior and
          your team. Fresh photos signal an active business.
        </li>
        <li>
          <strong>Fill in attributes</strong> like outdoor seating, delivery,
          takeout and accessibility, and post updates about specials and events.
        </li>
      </ul>
      <p>
        For the full walkthrough, see our{" "}
        <Link href="/google-business-profile-for-restaurants">
          Google Business Profile checklist
        </Link>
        .
      </p>

      <h2>Step 2: Make your website say what you are</h2>
      <p>
        Your website supports your profile by confirming who you are, what you
        serve and where you are. The basics:
      </p>
      <ul>
        <li>
          <strong>Page title and description:</strong> include your name,
          cuisine and city, for example &ldquo;Casa Maria | Cuban Restaurant in
          Miami, FL.&rdquo;
        </li>
        <li>
          <strong>A real text menu</strong> on a page of its own, not only a
          PDF or a photo. Google can read text, and phones display it better.
        </li>
        <li>
          <strong>Address, phone and hours as text</strong> on every page
          (the footer works), not baked into an image.
        </li>
        <li>
          <strong>One page per location</strong> if you have more than one,
          each with its own address, hours and photos.
        </li>
        <li>
          <strong>Pages for what people search:</strong> catering, private
          events, happy hour, brunch, gluten-free options. Each answers a
          specific question.
        </li>
        <li>
          <strong>Fast, mobile-friendly pages.</strong> Compress photos and
          keep layouts stable. Test at pagespeed.web.dev.
        </li>
        <li>
          <strong>Descriptive alt text and file names</strong> on food photos,
          which helps image search and accessibility.
        </li>
      </ul>
      <p>
        Go deeper on the two biggest wins:{" "}
        <Link href="/restaurant-menu-seo">building a menu page that gets found</Link>{" "}
        and <Link href="/restaurant-website-speed">making your site fast</Link>.
      </p>

      <h2>Step 3: Add structured data</h2>
      <p>
        Structured data is a small block of code that tells search engines
        your restaurant&rsquo;s details in a machine-readable way. The
        schema.org <code>Restaurant</code> type supports your cuisine, address,
        hours, price range, menu link and whether you accept reservations. The
        details must match what&rsquo;s visible on the page. Here is a
        simplified example:
      </p>
      <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
        <code>{SCHEMA_EXAMPLE}</code>
      </pre>
      <p>
        Validate your markup with Google&rsquo;s Rich Results Test. If you use
        WordPress, most SEO plugins can add this for you.
      </p>

      <h2>Step 4: Earn and manage reviews</h2>
      <p>
        Reviews affect both how high you appear and whether people click.
        Rating, review count, recency and your replies all matter.
      </p>
      <ul>
        <li>
          Ask happy guests at a natural moment: a QR code on the receipt or
          table tent, or a text after pickup.
        </li>
        <li>
          Never offer discounts or freebies in exchange for reviews, and never
          buy or fake them. Google prohibits both.
        </li>
        <li>
          Reply to every review, especially negative ones. Keep it short, calm
          and specific, and offer to make it right offline.
        </li>
        <li>
          Look for patterns in complaints. A slow-service theme is an
          operations fix, not a marketing one.
        </li>
      </ul>
      <p>
        More on what Google allows and what to say in replies:{" "}
        <Link href="/get-more-google-reviews-for-restaurants">
          how to get more Google reviews
        </Link>
        .
      </p>

      <h2>Step 5: Keep your listings consistent</h2>
      <p>
        Your name, address and phone number should be identical everywhere
        you&rsquo;re listed. Claim and check your profiles on Apple Maps (through
        Apple Business Connect), Bing Places, Yelp, Tripadvisor, Facebook and
        your delivery-app listings. Remove duplicate or closed listings that
        confuse customers and search engines.
      </p>

      <h2>Step 6: Earn local links and mentions</h2>
      <p>
        When trusted local sites link to you, it signals prominence. Realistic
        sources include local press and food bloggers, your chamber of commerce
        or neighborhood association, events you host or sponsor, charity
        partnerships, and nearby businesses and suppliers. Skip paid link
        schemes. They put your site at risk.
      </p>

      <h2>Step 7: Measure what&rsquo;s working</h2>
      <ul>
        <li>
          <strong>Google Search Console</strong> (free) shows which searches
          bring people to your site and which pages Google has indexed.
        </li>
        <li>
          <strong>Google Business Profile performance</strong> shows calls,
          direction requests and website clicks from your listing.
        </li>
        <li>
          <strong>Tag your links</strong> (UTM parameters) on your profile&rsquo;s
          website and order links so your analytics shows how many visits and
          orders Google sends you.
        </li>
      </ul>

      <h2>Common restaurant SEO mistakes</h2>
      <ul>
        <li>A menu that exists only as a PDF or an image</li>
        <li>No website at all, just a social media page</li>
        <li>Duplicate Google listings, or one that&rsquo;s unclaimed</li>
        <li>Different hours on your website, Google and delivery apps</li>
        <li>Ignoring reviews, or answering them defensively</li>
        <li>A slow site weighed down by huge photos</li>
      </ul>

      <h2>How long does it take?</h2>
      <p>
        Fixing an inaccurate or incomplete Google profile can improve things
        within weeks. Building prominence through reviews, links and content
        is a steady effort that usually takes a few months to show clearly.
        Keep at it: restaurants that treat SEO as routine upkeep tend to pull
        ahead of those that do it once.
      </p>

      <p>
        Not sure where you stand? The{" "}
        <Link href="/#score">free Restaurant Score</Link> checks your Google
        profile, site and reviews and shows how you compare to nearby
        restaurants. Or work through the{" "}
        <Link href="/restaurant-website-checklist">
          restaurant website checklist
        </Link>
        , then read{" "}
        <Link href="/get-more-restaurant-customers">
          how to get more restaurant customers
        </Link>
        . Based in South Florida? Read{" "}
        <Link href="/restaurant-marketing-miami">
          restaurant marketing in Miami
        </Link>
        .
      </p>
    </ContentPage>
  );
}
