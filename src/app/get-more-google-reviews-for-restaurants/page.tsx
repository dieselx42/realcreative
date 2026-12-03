import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find(
  (g) => g.path === "/get-more-google-reviews-for-restaurants",
)!;

export const metadata: Metadata = pageMetadata(page);

export default function GoogleReviewsPage() {
  return (
    <ContentPage
      page={page}
      heading="How to Get More Google Reviews for Your Restaurant (and Reply to Them)"
      lead="Reviews do two jobs at once. They help new guests decide where to eat, and they are part of how Google decides which restaurants to show. Most happy guests never leave a review unless someone makes it easy, so here is how to ask the right way without breaking Google&rsquo;s rules."
    >
      <h2>Why reviews matter</h2>
      <p>
        Google has said that review count and rating are part of what makes a
        local business prominent. Guests look at the stars, read the most recent
        comments and decide in seconds. Both how many reviews you have and how
        recent they are count, so a steady flow beats a pile of old ones.
      </p>

      <h2>Know the rules before you ask</h2>
      <p>
        Google&rsquo;s{" "}
        <a
          href="https://support.google.com/contributionpolicy/answer/7400114"
          target="_blank"
          rel="noopener"
        >
          fake engagement policy
        </a>{" "}
        is clear, and violations can get reviews removed. As it stands today:
      </p>
      <ul>
        <li>You may ask guests for genuine reviews.</li>
        <li>
          Don&rsquo;t offer discounts, free items or anything else in exchange
          for a review, or for changing or removing one.
        </li>
        <li>
          Don&rsquo;t review-gate: don&rsquo;t ask only happy guests, and
          don&rsquo;t discourage negative reviews.
        </li>
        <li>
          Don&rsquo;t pressure guests on the spot, set review quotas for staff,
          or ask for specific wording, including a server&rsquo;s name.
        </li>
        <li>
          Don&rsquo;t write reviews of your own restaurant, or ask staff or
          relatives to.
        </li>
      </ul>
      <p>Policies change, so check the current version now and then.</p>

      <h2>Make it a one-tap ask</h2>
      <p>
        From your Google Business Profile you can copy a direct link to your
        review form. Turn it into a QR code with any free generator and put it
        where guests already look:
      </p>
      <ul>
        <li>On receipts and check presenters</li>
        <li>On to-go bags and takeout stickers</li>
        <li>On table cards or the back of the menu</li>
        <li>In the confirmation or thank-you email after an online order</li>
      </ul>
      <p>
        If you follow up by email or text, only message guests who agreed to
        hear from you, and send the same message to everyone rather than just
        the people you think were happy.
      </p>

      <h2>Build a routine, not a campaign</h2>
      <p>
        Decide where the ask lives, usually the receipt and the post-order
        email, and then it happens every day without extra effort. Give staff a
        short line they can say to any guest, such as &ldquo;If you enjoyed
        tonight, a Google review helps us a lot.&rdquo; A steady trickle keeps
        your newest reviews fresh and looks natural.
      </p>

      <h2>Reply to every review</h2>
      <p>
        Replies show future guests how you treat people. Aim to answer within a
        day or two, in the language the guest used. Keep each reply short and
        specific.
      </p>
      <h3>Praise</h3>
      <p>
        Thank the guest, mention something specific they said, and invite them
        back. For example: &ldquo;Thank you, Maria! We&rsquo;re so glad the
        ropa vieja hit the spot. See you next Friday.&rdquo;
      </p>
      <h3>Mixed or negative reviews</h3>
      <ul>
        <li>Thank them for the feedback and acknowledge what went wrong.</li>
        <li>Don&rsquo;t argue, make excuses or reveal details about the visit.</li>
        <li>Say what you&rsquo;re doing about it, then offer a phone number or email to continue offline.</li>
      </ul>
      <p>
        For example: &ldquo;We&rsquo;re sorry the wait was longer than it should
        have been on Saturday. We&rsquo;ve added a host to busy nights. Please
        email us so we can make it right.&rdquo;
      </p>
      <h3>Reviews that break Google&rsquo;s rules</h3>
      <p>
        If a review is spam, off-topic or clearly fake, flag it from your
        profile instead of arguing with it in public.
      </p>

      <h2>Put what guests say to work</h2>
      <p>
        Read your reviews for patterns. If guests keep praising one dish,
        feature it. If they keep mentioning slow service on weekends, fix it.
        Your reviews are free market research.
      </p>

      <h2>See how you compare</h2>
      <p>
        Your rating and review count mean the most next to the restaurants
        guests are choosing between. The{" "}
        <Link href="/#score">free Restaurant Score</Link> compares your reviews
        with nearby restaurants. To complete the rest of your listing, use our{" "}
        <Link href="/google-business-profile-for-restaurants">
          Google Business Profile checklist
        </Link>
        , or see the full{" "}
        <Link href="/restaurant-seo">restaurant SEO guide</Link>.
      </p>
    </ContentPage>
  );
}
