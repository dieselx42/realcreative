import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find((g) => g.path === "/increase-restaurant-sales")!;

export const metadata: Metadata = pageMetadata(page);

export default function IncreaseSalesPage() {
  return (
    <ContentPage
      page={page}
      heading="How to Increase Restaurant Sales: 9 Levers That Actually Move Revenue"
      lead="“More marketing” isn’t a plan. Restaurant sales come from a few levers you can pull one at a time: more guests, bigger checks, more visits, more channels, and fewer lost orders."
    >
      <h2>The simple math of restaurant sales</h2>
      <p>
        Sales come down to three numbers multiplied together:{" "}
        <strong>guests × average check × how often they come back</strong>,
        plus the revenue from any extra channels you add. Because they multiply,
        small improvements in each one compound.
      </p>
      <p>
        Here is a hypothetical example. Say you serve 3,000 guests a month at a
        $28 average spend, which is $84,000. If you improved guest count,
        average spend and repeat visits by just 5% each, you&rsquo;d be at
        roughly $97,000 a month, about $13,000 more, without a single big
        change. The levers below are how you find those percentages.
      </p>

      <h2>1. Get more guests</h2>
      <p>
        Traffic is the top of the funnel: people finding you on Google, social
        media, through partners and by word of mouth. Start with a complete
        Google Business Profile and a clear website, then add one new-guest
        tactic at a time. See{" "}
        <Link href="/get-more-restaurant-customers">
          how to get more restaurant customers
        </Link>
        .
      </p>

      <h2>2. Convert more of the visitors you already have</h2>
      <p>
        If people visit your site or profile but don&rsquo;t order, call or
        book, you have a conversion problem, which is often the cheapest one to
        fix. Put a clear order or reservation button on the first screen, make
        the menu one tap away, make your phone number tap-to-call, and speed up
        the page. Use the{" "}
        <Link href="/restaurant-website-checklist">
          restaurant website checklist
        </Link>
        .
      </p>

      <h2>3. Raise the average check, honestly</h2>
      <p>
        Guide guests toward items they&rsquo;ll love and that you profit from.
        Design the menu so your best dishes stand out, write appetizing
        descriptions, suggest pairings, and offer add-ons at the right moment,
        including at online checkout: a side, a drink, a dessert. Bundles and
        combos make bigger orders feel like a good deal. Watch your food costs
        and never push items the kitchen can&rsquo;t deliver well.
      </p>

      <h2>4. Get guests to come more often</h2>
      <p>
        A regular who visits twice a month instead of once is worth double,
        with no new acquisition cost. Collect emails and phone numbers (with
        consent), run a simple loyalty reward, send birthday offers, and build
        a rhythm guests can look forward to: weekly specials, seasonal menus,
        events.
      </p>

      <h2>5. Fill your slow periods</h2>
      <p>
        Look at your slowest days and hours. Empty seats cost you the most
        when your fixed costs are the same. Early-bird or happy-hour offers,
        midweek specials, trivia or music nights, and reservations promotions
        can bring in guests when you have capacity, without discounting your
        busiest times.
      </p>

      <h2>6. Add revenue channels</h2>
      <p>
        Your dining room and regular menu aren&rsquo;t your only products.
        Consider catering and corporate lunches, private events and buyouts,
        gift cards, family-style packs for pickup, and retail items such as
        sauces or merchandise. Each is a sale that doesn&rsquo;t depend on a
        free table tonight.
      </p>

      <h2>7. Own your online ordering and cut commissions</h2>
      <p>
        Delivery apps find you new customers, and charge a commission on every
        order. Moving repeat customers to your own ordering keeps more of each
        sale and gives you their contact details. Use the{" "}
        <Link href="/direct-ordering-vs-delivery-apps">
          commission calculator
        </Link>{" "}
        to see what that could mean for you.
      </p>

      <h2>8. Remove friction and lost orders</h2>
      <p>
        Every confusing step loses a sale: wrong hours online, an out-of-date
        menu, a clunky checkout, calls that go unanswered, a long wait with no
        waitlist or reservation option. Walk through your own ordering and
        booking flow on a phone, and make sure your information matches
        across your site, Google and the apps.
      </p>

      <h2>9. Protect your reputation</h2>
      <p>
        Your Google rating and reviews show up before anyone sees your menu.
        Ask happy guests for reviews, reply to all of them, and treat repeated
        complaints as operational fixes. A better rating improves the share of
        people who choose you when they see you next to competitors.
      </p>

      <h2>Measure it, then pick one lever a month</h2>
      <p>
        Track a few numbers weekly: guests or orders, average check, repeat
        visit rate, sales by channel, and the commissions you pay. Choose one
        lever to work on each month, change one thing, and watch the numbers.
        That is how small, boring improvements become real growth.
      </p>

      <p>
        Curious which of these your website is holding back? Get your{" "}
        <Link href="/#score">free Restaurant Score</Link> to see where the
        biggest gaps are and what they may be costing you.
      </p>
    </ContentPage>
  );
}
