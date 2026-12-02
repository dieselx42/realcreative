import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find((g) => g.path === "/restaurant-marketing-ideas")!;

export const metadata: Metadata = pageMetadata(page);

export default function MarketingIdeasPage() {
  return (
    <ContentPage
      page={page}
      heading="15 Restaurant Marketing Ideas to Fill Tables and Bring Guests Back"
      lead="You don&rsquo;t need a big budget to market a restaurant, but you do need a plan. These fifteen ideas are grouped by what they do for you: getting found, winning new guests, bringing them back, and owning the relationship."
    >{" "}
      <p>
        Don&rsquo;t try to do all fifteen at once. Pick two or three from different
        groups, do them well for a month, then add more. For each idea we&rsquo;ve
        included a small first step you can take this week.
      </p>

      <h2>Get found</h2>
      <h3>1. Perfect your Google Business Profile</h3>
      <p>Your profile is often the first thing a new guest sees. Fill in every field, pick precise categories, and keep hours, menu and order links current. See our <Link href="/restaurant-seo">restaurant SEO guide</Link>.</p>
      <p>
        <strong>Start this week:</strong> Claim and verify your profile, then add ten fresh photos.
      </p>
      <h3>2. Post updates and photos to your profile every week</h3>
      <p>Specials, events and new dishes posted to your profile keep it active and give people a reason to choose you.</p>
      <p>
        <strong>Start this week:</strong> Schedule a 10-minute weekly slot to post one photo and one update.
      </p>
      <h3>3. Claim Apple Maps and Bing listings</h3>
      <p>iPhone users often search in Apple Maps, and Bing powers other assistants and search tools. Both are free to claim.</p>
      <p>
        <strong>Start this week:</strong> Claim your Apple Business Connect and Bing Places listings and copy your Google details exactly.
      </p>
      <h2>Win new guests</h2>
      <h3>4. Show the food on Instagram and TikTok</h3>
      <p>Short videos of prep, plating and the first bite are the most shareable thing a restaurant makes. Consistency beats polish.</p>
      <p>
        <strong>Start this week:</strong> Film three 15-second clips on your next service and tag your location.
      </p>
      <h3>5. Invite local creators and food writers</h3>
      <p>Local food creators already have the attention of your neighbors. Invite them in rather than just asking for a post.</p>
      <p>
        <strong>Start this week:</strong> List five local creators, invite two for a tasting, and ask them to disclose that the meal was hosted, as the FTC requires.
      </p>
      <h3>6. Test small, local paid ads</h3>
      <p>A small daily budget aimed a few miles around you can promote one clear offer or event. Keep it to one message at a time.</p>
      <p>
        <strong>Start this week:</strong> Run a two-week test for a single offer, with tagged links so you can see the orders it drives.
      </p>
      <h3>7. Host events</h3>
      <p>Trivia, live music, wine dinners, chef&rsquo;s tables and holiday menus give people a reason to come now rather than someday, and give you something to post about.</p>
      <p>
        <strong>Start this week:</strong> Pick one slow night and plan a recurring event for it.
      </p>
      <h3>8. Partner with nearby businesses</h3>
      <p>Offices, hotels, gyms, studios and schools are full of people who need lunch, dinner or somewhere to send guests.</p>
      <p>
        <strong>Start this week:</strong> Visit three neighbors with menus and a simple offer for their staff or guests.
      </p>
      <h3>9. Promote catering and private events</h3>
      <p>Group orders and events are large, planned sales. A dedicated page and menu makes you easy to book.</p>
      <p>
        <strong>Start this week:</strong> Add a catering and events page with a menu, photos and an inquiry form.
      </p>
      <h2>Bring them back</h2>
      <h3>10. Build an email and SMS list</h3>
      <p>A list you own lets you reach guests without paying for the click again. Always get clear consent and honor opt-outs.</p>
      <p>
        <strong>Start this week:</strong> Add a signup with an offer to your website, receipts and table tents.
      </p>
      <h3>11. Start a simple loyalty program</h3>
      <p>A punch card or points on online orders gives regulars a reason to pick you over the next option.</p>
      <p>
        <strong>Start this week:</strong> Choose a reward that is easy to explain, such as a free item after a set number of visits.
      </p>
      <h3>12. Send birthday and anniversary offers</h3>
      <p>Personal, timely messages feel thoughtful and have a built-in reason to visit, often with a group.</p>
      <p>
        <strong>Start this week:</strong> Add a birthday field to your signup and set up one automatic email.
      </p>
      <h3>13. Ask for reviews and reply to them</h3>
      <p>Reviews influence who gets the click. Asking at the right moment and answering every review shows you care. See our <Link href="/restaurant-seo">restaurant SEO guide</Link>.</p>
      <p>
        <strong>Start this week:</strong> Put a review QR code on receipts and reply to every review this week.
      </p>
      <h2>Own your channels</h2>
      <h3>14. Push direct online ordering</h3>
      <p>Every order you move from a delivery app to your own channel keeps the commission. Start with your regulars. See our <Link href="/direct-ordering-vs-delivery-apps">commission calculator</Link>.</p>
      <p>
        <strong>Start this week:</strong> Make &ldquo;Order online&rdquo; the first button on your site and add a direct-order QR code to packaging.
      </p>
      <h3>15. Track what works</h3>
      <p>Without tracking you can&rsquo;t tell which efforts pay. A few simple habits are enough.</p>
      <p>
        <strong>Start this week:</strong> Tag your links, use a promo code per channel, and ask new guests how they heard about you.
      </p>

      <h2>Where to start</h2>
      <p>
        If you&rsquo;re short on time, begin with the foundations: a complete
        Google profile (idea 1), a way to collect emails (idea 10), and a clear
        direct-ordering button (idea 14). They work every day without ongoing
        ad spend. Then add one new-guest tactic at a time and measure it.
      </p>
      <p>
        Wondering how your online presence stacks up before you spend anything?
        Get your <Link href="/#score">free Restaurant Score</Link>. For the full
        picture of where customers come from, read{" "}
        <Link href="/get-more-restaurant-customers">
          how to get more restaurant customers
        </Link>
        .
      </p>
    </ContentPage>
  );
}
