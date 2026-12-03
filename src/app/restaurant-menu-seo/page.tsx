import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find((g) => g.path === "/restaurant-menu-seo")!;

export const metadata: Metadata = pageMetadata(page);

const SAMPLE_JSON_LD = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "name": "Example Trattoria",
  "url": "https://www.example.com",
  "telephone": "+1-305-555-0100",
  "servesCuisine": "Italian",
  "priceRange": "$$",
  "menu": "https://www.example.com/menu",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "123 Example Street",
    "addressLocality": "Miami",
    "addressRegion": "FL",
    "postalCode": "33101",
    "addressCountry": "US"
  }
}
</script>`;

export default function MenuSeoPage() {
  return (
    <ContentPage
      page={page}
      heading="Restaurant Menu SEO: HTML vs. PDF Menus (and What to Put on the Page)"
      lead="Your menu is the page most guests actually want, and it is often the weakest page on a restaurant website. A menu that loads fast, reads well on a phone and can be found by search engines wins guests who are deciding right now."
    >
      <p>
        People search for food in many ways: a cuisine and a place, a dish, or
        something like &ldquo;brunch near me.&rdquo; Search engines can only
        match those searches to a menu they can read. Here is how to build one
        that does the job.
      </p>

      <h2>HTML menu vs. PDF menu vs. image menu</h2>
      <h3>HTML menu (best)</h3>
      <p>
        The menu is real text on a normal web page. It loads quickly, resizes
        to any screen, can be read by search engines and screen readers, and is
        easy to update. It also lets you link from the menu straight to
        ordering or reservations.
      </p>
      <h3>PDF menu (acceptable as an extra)</h3>
      <p>
        Search engines can read many PDFs, but on a phone a PDF means a
        download, pinching and zooming, and no navigation back to your site.
        They are also easy to forget to update, so old prices linger. If you
        like a printable version, offer the PDF as a secondary link next to the
        HTML menu.
      </p>
      <h3>Image menu (avoid)</h3>
      <p>
        A photo or scan of a menu is text that search engines and screen
        readers can&rsquo;t reliably read. It is also usually large and slow.
        If your menu is an image today, turning it into text is one of the
        highest-value fixes you can make.
      </p>

      <h2>What a good menu page includes</h2>
      <ul>
        <li>
          <strong>A dedicated URL</strong> such as <code>/menu</code>, linked
          from your main navigation and your Google Business Profile.
        </li>
        <li>
          <strong>A clear title and heading</strong> with your cuisine and
          city, for example &ldquo;Menu | Example Trattoria, Italian
          Restaurant in Miami.&rdquo;
        </li>
        <li>
          <strong>Dish names, descriptions and prices</strong> as text, grouped
          under headings like Starters, Mains and Desserts.
        </li>
        <li>
          <strong>Dietary notes</strong> such as vegetarian, vegan or
          gluten-free options. If you list allergens, keep them accurate and
          current.
        </li>
        <li>
          <strong>Obvious next steps:</strong> an order button and a
          reservation button near the top.
        </li>
        <li>
          <strong>Photos of signature dishes</strong> with descriptive alt
          text, sized for the screen so the page stays fast.
        </li>
        <li>
          <strong>Separate menus</strong> for lunch, dinner, brunch, drinks and
          catering where they differ, each easy to reach.
        </li>
      </ul>

      <h2>Add structured data</h2>
      <p>
        Structured data is a small block of code that spells out facts about
        your restaurant for search engines. Google&rsquo;s documentation for
        local businesses lists <code>menu</code> and <code>servesCuisine</code>{" "}
        among the recommended properties, alongside your opening hours,
        telephone number, price range and location. Here is a minimal example
        for the menu page or your homepage:
      </p>
      <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm leading-relaxed text-slate-100">
        <code>{SAMPLE_JSON_LD}</code>
      </pre>
      <p>
        Replace the example details with your own, and test the result with
        Google&rsquo;s Rich Results Test. Structured data helps search engines
        understand your page, but it doesn&rsquo;t guarantee a special result,
        so don&rsquo;t skip the visible menu text. See step 3 of our{" "}
        <Link href="/restaurant-seo">restaurant SEO guide</Link> for more.
      </p>

      <h2>Keep every menu in sync</h2>
      <p>
        Your website, Google Business Profile, delivery apps and printed menus
        should show the same dishes and prices. Pick one source of truth, update
        it first, then push the changes outward. Add a seasonal &ldquo;updated&rdquo;
        note to the menu page so guests know it is current.
      </p>

      <h2>Quick menu checklist</h2>
      <ol>
        <li>Is your menu text on a normal page rather than an image or PDF?</li>
        <li>Does the page load quickly on a phone with a normal connection?</li>
        <li>Do the title and heading mention your cuisine and city?</li>
        <li>Is there an order or reserve button without scrolling?</li>
        <li>Do your prices match Google and your delivery apps?</li>
        <li>Have you added structured data and tested it?</li>
      </ol>

      <p>
        Want to know whether your own menu is readable? The{" "}
        <Link href="/#score">free Restaurant Score</Link> checks your homepage
        and menu or order pages and tells you what it can and can&rsquo;t read.
        Slow menu pages are a common culprit, so also read{" "}
        <Link href="/restaurant-website-speed">
          how to speed up your restaurant website
        </Link>
        .
      </p>
    </ContentPage>
  );
}
