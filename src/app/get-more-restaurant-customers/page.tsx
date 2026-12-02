import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find((g) => g.path === "/get-more-restaurant-customers")!;

export const metadata: Metadata = pageMetadata(page);

export default function MoreCustomersPage() {
  return (
    <ContentPage
      page={page}
      heading="How to Get More Customers for Your Restaurant (Online and In Person)"
      lead="Every restaurant&rsquo;s traffic comes from a handful of places. Here&rsquo;s a simple framework for getting more of it: be found, be chosen, be easy to order from, and be remembered."
    >
      <h2>Where restaurant customers come from</h2>
      <p>
        The mix is different for every restaurant, so the first job is to
        look at your own. Most guests arrive through some combination of the
        sources below.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-300 text-ink">
              <th className="py-2 pr-4 font-semibold">Source</th>
              <th className="py-2 pr-4 font-semibold">How guests use it</th>
              <th className="py-2 font-semibold">What to do</th>
            </tr>
          </thead>
          <tbody className="align-top">
            <tr className="border-b border-slate-200">
              <th className="py-2 pr-4 font-medium text-ink">Google Search and Maps</th>
              <td className="py-2 pr-4">&ldquo;Near me&rdquo; and cuisine searches</td>
              <td className="py-2">Complete profile, reviews, fast site</td>
            </tr>
            <tr className="border-b border-slate-200">
              <th className="py-2 pr-4 font-medium text-ink">Social media</th>
              <td className="py-2 pr-4">Discovery through food video and friends&rsquo; posts</td>
              <td className="py-2">Consistent short video, local creators</td>
            </tr>
            <tr className="border-b border-slate-200">
              <th className="py-2 pr-4 font-medium text-ink">Word of mouth</th>
              <td className="py-2 pr-4">Recommendations from people they trust</td>
              <td className="py-2">Great service, easy sharing, referral perks</td>
            </tr>
            <tr className="border-b border-slate-200">
              <th className="py-2 pr-4 font-medium text-ink">Delivery apps</th>
              <td className="py-2 pr-4">Browsing and ordering at home</td>
              <td className="py-2">Good photos and menu, then move regulars direct</td>
            </tr>
            <tr className="border-b border-slate-200">
              <th className="py-2 pr-4 font-medium text-ink">Walk-by and local partners</th>
              <td className="py-2 pr-4">Seeing you in person or hearing about you from a neighbor</td>
              <td className="py-2">Signage, menus nearby, business partnerships</td>
            </tr>
            <tr>
              <th className="py-2 pr-4 font-medium text-ink">Email, SMS and loyalty</th>
              <td className="py-2 pr-4">Past guests invited back</td>
              <td className="py-2">Collect contacts, send useful offers</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>1. Be found</h2>
      <p>
        If a hungry person nearby can&rsquo;t find you, nothing else matters.
        Your Google Business Profile does most of the work here: a complete
        profile with accurate hours, a menu link and fresh photos is what
        shows up when someone searches &ldquo;Mexican food near me.&rdquo; Back
        it with a website that clearly states your cuisine and city. The{" "}
        <Link href="/restaurant-seo">restaurant SEO guide</Link> walks through
        every step.
      </p>

      <h2>2. Be chosen</h2>
      <p>
        Once people find you, they compare you to two or three other places in
        seconds. They look at photos, rating, reviews and price. Make your best
        food look its best, keep your rating healthy by fixing repeated
        complaints, reply to reviews, and make it obvious what makes you
        different: the dish you&rsquo;re known for, the story, the atmosphere.
      </p>

      <h2>3. Be easy</h2>
      <p>
        Friction loses guests quietly. A slow site, a hidden menu, wrong hours
        or a confusing order flow sends people to the competitor one tap
        away. Check that your homepage loads fast on a phone, your order or
        reserve button is visible without scrolling, your phone number is
        tap-to-call, and your hours match everywhere. The{" "}
        <Link href="/restaurant-website-checklist">
          restaurant website checklist
        </Link>{" "}
        covers each of these.
      </p>

      <h2>4. Be remembered</h2>
      <p>
        Winning a first visit is the expensive part. Make the second and third
        cheap by capturing an email or phone number (with consent), offering a
        reason to return, and staying in touch with specials and events.
        Regulars are your most profitable customers, and the best source of
        referrals and reviews.
      </p>

      <h2>Understanding your website traffic</h2>
      <p>
        If you have a website, it can tell you a lot. Set up Google Search
        Console to see which searches lead to you, and Google Analytics to see
        what visitors do. Track the actions that matter: clicks on{" "}
        <em>Order</em>, <em>Call</em>, <em>Directions</em> and{" "}
        <em>Reserve</em>.
      </p>
      <ul>
        <li>
          <strong>Lots of visits but few orders or calls?</strong> That&rsquo;s a
          conversion problem: fix speed, button placement and the menu.
        </li>
        <li>
          <strong>Few visits?</strong> That&rsquo;s a visibility problem: work on
          your Google profile, reviews and local content.
        </li>
      </ul>

      <h2>A 30-day plan</h2>
      <ol>
        <li>
          <strong>Week 1, foundations:</strong> claim and complete your Google
          profile, correct hours everywhere, add fresh photos, and put your
          menu on the site as text.
        </li>
        <li>
          <strong>Week 2, website fixes:</strong> compress photos, move your
          order or reserve button above the fold, add tap-to-call, and add an
          email signup.
        </li>
        <li>
          <strong>Week 3, reviews and repeat guests:</strong> put review QR
          codes on receipts, reply to every review, and send your first email
          or text.
        </li>
        <li>
          <strong>Week 4, promote and measure:</strong> run one offer or event,
          visit three nearby businesses, try a small local ad, and tag your
          links so you can see what worked.
        </li>
      </ol>

      <p>
        Want to know where you stand before you start? Get your{" "}
        <Link href="/#score">free Restaurant Score</Link>. Looking for more
        tactics? See{" "}
        <Link href="/restaurant-marketing-ideas">
          15 restaurant marketing ideas
        </Link>{" "}
        and{" "}
        <Link href="/increase-restaurant-sales">
          how to increase restaurant sales
        </Link>
        .
      </p>
    </ContentPage>
  );
}
