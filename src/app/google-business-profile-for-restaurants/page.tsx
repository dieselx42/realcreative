import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find(
  (g) => g.path === "/google-business-profile-for-restaurants",
)!;

export const metadata: Metadata = pageMetadata(page);

export default function GoogleBusinessProfilePage() {
  return (
    <ContentPage
      page={page}
      heading="Google Business Profile for Restaurants: The Setup and Optimization Checklist"
      lead="Your Google Business Profile is the listing that appears in Google Search and Google Maps when someone looks for a place to eat. For many guests it is the first thing they see, and sometimes the only thing, before they choose. This checklist covers every part of it that matters for a restaurant."
    >
      <p>
        Google says local results are based mainly on relevance, distance and
        prominence. You can&rsquo;t move your restaurant, but a complete,
        accurate profile helps with relevance, and reviews, photos and mentions
        across the web build prominence. Work through the steps below in order.
        For the bigger picture, see our{" "}
        <Link href="/restaurant-seo">restaurant SEO guide</Link>.
      </p>

      <h2>1. Claim it, then verify it</h2>
      <p>
        Search for your restaurant on Google Maps first. Many restaurants
        already have a listing that Google or a guest created. If yours exists,
        claim it instead of creating a second one. Duplicate listings split your
        reviews and confuse guests. Verification options vary by business and
        can take a few days, so start early.
      </p>

      <h2>2. Get the basics exactly right</h2>
      <ul>
        <li>
          <strong>Name:</strong> use the name on your sign and menu. Adding
          keywords or your city to the name can get a profile suspended.
        </li>
        <li>
          <strong>Address:</strong> a real, staffed location where guests can
          visit. Avoid P.O. boxes and virtual offices for a restaurant.
        </li>
        <li>
          <strong>Phone and website:</strong> a number that is answered during
          service, and a website link that works on a phone.
        </li>
        <li>
          <strong>Hours:</strong> set regular hours, then add special hours for
          holidays ahead of time. If you close for a private event or a storm,
          update the profile that day.
        </li>
      </ul>

      <h2>3. Pick specific categories</h2>
      <p>
        Your primary category tells Google what kind of restaurant you are. Be as
        specific as is true: &ldquo;Cuban restaurant&rdquo; or &ldquo;Pizza
        restaurant&rdquo; says more than &ldquo;Restaurant.&rdquo; Add secondary
        categories only for things you genuinely offer, such as &ldquo;Bar&rdquo;
        or &ldquo;Catering service.&rdquo;
      </p>

      <h2>4. Add your menu, order and reservation links</h2>
      <p>
        Guests who are ready to act want a button, not a search. Add a link to
        your menu, and add ordering and reservation links wherever Google offers
        them. If you run your own online ordering, make that link easy to find,
        because it is the channel where you keep the whole order. Our{" "}
        <Link href="/direct-ordering-vs-delivery-apps">commission calculator</Link>{" "}
        shows what that difference is worth.
      </p>

      <h2>5. Fill in attributes and write a description</h2>
      <p>
        Attributes answer guests&rsquo; questions before they ask: dine-in,
        takeout, delivery, outdoor seating, reservations, vegetarian options,
        wheelchair-accessible entrance and so on. Turn on only what is true.
      </p>
      <p>
        For the description, say what you serve, where you are and what makes
        you different, in plain language. Skip links, special-offer wording and
        ALL CAPS. Put the most important details first.
      </p>

      <h2>6. Upload real photos, and keep adding them</h2>
      <p>
        Show the outside, so people can find the door, along with the dining
        room, the dishes, the drinks and the team. Use your own photos rather
        than stock images, and add new ones regularly. A profile with recent
        photos looks open for business.
      </p>

      <h2>7. Add your menu items</h2>
      <p>
        Where Google lets you, add dishes with names, descriptions, prices and
        photos. Keep them in step with your website and your in-house menu. Our{" "}
        <Link href="/restaurant-menu-seo">menu SEO guide</Link> explains how to
        build the website side.
      </p>

      <h2>8. Post updates</h2>
      <p>
        Use updates for events, specials, a new menu or holiday hours. They keep
        your profile current for guests and give people a reason to click.
        Weekly is plenty, and monthly beats never.
      </p>

      <h2>9. Earn reviews and reply to them</h2>
      <p>
        Reviews shape who gets chosen and are part of prominence. Ask for them
        the right way and answer every one. We cover both in{" "}
        <Link href="/get-more-google-reviews-for-restaurants">
          how to get more Google reviews
        </Link>
        .
      </p>

      <h2>10. Keep your details consistent everywhere</h2>
      <p>
        Your name, address, phone and hours should match across your website,
        Apple Business Connect, Bing Places, Yelp, TripAdvisor and your delivery
        app listings. Mismatched details make it harder for search engines to
        trust the listing, and for guests to trust the hours.
      </p>

      <h2>Common mistakes to avoid</h2>
      <ul>
        <li>A keyword-stuffed business name</li>
        <li>Duplicate or unclaimed listings for the same restaurant</li>
        <li>Holiday and event hours that were never updated</li>
        <li>Ignoring edits that guests suggest to your listing</li>
        <li>A website link that is broken or points to a page that isn&rsquo;t mobile-friendly</li>
        <li>Choosing categories or attributes for things you don&rsquo;t offer</li>
      </ul>

      <h2>Measure what the profile brings in</h2>
      <p>
        Your profile&rsquo;s performance view shows how many people called,
        asked for directions or clicked to your website, and whether they found
        you in Search or Maps. Check it monthly. To see those visitors in Google
        Analytics, add tracking parameters such as{" "}
        <code>?utm_source=google&amp;utm_medium=organic&amp;utm_campaign=gbp</code>{" "}
        to the website link on your profile.
      </p>

      <p>
        Curious how your listing compares? The{" "}
        <Link href="/#score">free Restaurant Score</Link> looks up your Google
        listing and reviews and compares you with nearby restaurants. Then work
        through the{" "}
        <Link href="/restaurant-website-checklist">
          restaurant website checklist
        </Link>{" "}
        to cover the website side.
      </p>
    </ContentPage>
  );
}
