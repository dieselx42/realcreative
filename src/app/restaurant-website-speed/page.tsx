import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/ContentPage";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find((g) => g.path === "/restaurant-website-speed")!;

export const metadata: Metadata = pageMetadata(page);

export default function WebsiteSpeedPage() {
  return (
    <ContentPage
      page={page}
      heading="Restaurant Website Speed: Why Slow Sites Lose Orders and How to Fix Yours"
      lead="Most people visit a restaurant website on a phone, often hungry, often standing somewhere with a weak signal. If your menu takes too long to appear, they go back to the results and pick someone else. Speed is not a technical nicety. It decides whether guests see your menu at all."
    >
      <h2>What Google measures</h2>
      <p>
        Google reports three main measurements, called Core Web Vitals. For
        each, Google considers a page &ldquo;good&rdquo; when at least 75% of
        visits meet the target:
      </p>
      <ul>
        <li>
          <strong>Loading (Largest Contentful Paint):</strong> the main content
          shows in 2.5 seconds or less.
        </li>
        <li>
          <strong>Responsiveness (Interaction to Next Paint):</strong> the page
          reacts to taps in 200 milliseconds or less.
        </li>
        <li>
          <strong>Visual stability (Cumulative Layout Shift):</strong> things
          don&rsquo;t jump around while loading, with a score of 0.1 or less.
        </li>
      </ul>
      <p>
        Google has said page experience is one of many signals, and relevant,
        helpful content matters more. The bigger reason to care is simpler: a
        slow page frustrates the guests you already earned.
      </p>

      <h2>What slows restaurant sites down</h2>
      <ul>
        <li>
          <strong>Huge photos.</strong> A hero image straight from a camera or
          designer can be several megabytes.
        </li>
        <li>
          <strong>Background video.</strong> Autoplaying video behind the header
          looks great on a fast office connection and terrible on a phone.
        </li>
        <li>
          <strong>Third-party widgets.</strong> Chat boxes, pop-ups, social
          feeds, map embeds, reservation and ordering widgets and several
          tracking scripts each add weight.
        </li>
        <li>
          <strong>Heavy themes and plugins.</strong> Page builders and
          unneeded plugins load code on every page, including pages that
          don&rsquo;t use it.
        </li>
        <li>
          <strong>Too many fonts.</strong> Each extra font family or weight is
          another file to download.
        </li>
        <li>
          <strong>Slow hosting and no caching.</strong> A slow server delays
          everything else.
        </li>
        <li>
          <strong>Image or PDF menus.</strong> They are large and slow to open
          on mobile. See our{" "}
          <Link href="/restaurant-menu-seo">menu SEO guide</Link>.
        </li>
      </ul>

      <h2>The fixes that matter most, in order</h2>
      <ol>
        <li>
          <strong>Resize and compress images.</strong> Export photos at the size
          they appear, use modern formats such as WebP or AVIF where your
          platform supports them, and lazy-load images below the first screen.
        </li>
        <li>
          <strong>Replace background video with a still image</strong> on
          mobile, or let guests tap to play.
        </li>
        <li>
          <strong>Cut what you don&rsquo;t need.</strong> Remove unused plugins,
          old tracking tags and widgets nobody uses.
        </li>
        <li>
          <strong>Load heavy widgets only when needed,</strong> for example the
          map or reservation widget on the page that needs it rather than on
          every page.
        </li>
        <li>
          <strong>Use one or two fonts,</strong> and only the weights you
          actually use.
        </li>
        <li>
          <strong>Turn on caching and use a content delivery network</strong>{" "}
          (many hosts include both), and check that your hosting plan keeps up
          with your busiest hours.
        </li>
        <li>
          <strong>Reserve space for images and embeds</strong> so the layout
          doesn&rsquo;t jump while the page loads.
        </li>
      </ol>

      <h2>How to test your site</h2>
      <p>
        Run your homepage and your menu page through Google&rsquo;s PageSpeed
        Insights and read the mobile results first. If the report shows real
        user data for your site, that is the most reliable view. Otherwise the
        lab results show the problems to fix. Then load your site on a real
        phone using mobile data, not office Wi-Fi, and see how it feels.
        Re-test after every change so you know what helped.
      </p>

      <h2>Speed is part of your score</h2>
      <p>
        Performance is one of the seven areas in the{" "}
        <Link href="/how-we-score">Restaurant Score</Link>, measured with
        Google&rsquo;s mobile speed test. Get yours with the{" "}
        <Link href="/#score">free Restaurant Score</Link>, and use the{" "}
        <Link href="/restaurant-website-checklist">
          restaurant website checklist
        </Link>{" "}
        to catch the other basics.
      </p>
    </ContentPage>
  );
}
