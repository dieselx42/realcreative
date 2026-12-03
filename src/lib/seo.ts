import type { Metadata } from "next";

import { BRAND } from "@/lib/brand";

/**
 * Indexable content pages. One registry feeds the sitemap, the footer links,
 * the "related guides" blocks, and each page's metadata, so a new guide only
 * needs to be added here.
 */
export type GuideTopic = "SEO" | "Marketing" | "Traffic" | "Sales" | "Tools";

export interface SitePage {
  path: string;
  /** <title> text (the site name is appended by the layout template). */
  title: string;
  /** Short link label for the footer / related-guides lists. */
  label: string;
  topic: GuideTopic;
  description: string;
  /** ISO dates, used for Article markup and sitemap lastModified. */
  published: string;
  updated: string;
  /** Set to false to keep a page out of the footer link list (the hub still lists it). */
  inFooter?: boolean;
}

export const TOPIC_INFO: Record<GuideTopic, { name: string; blurb: string }> = {
  SEO: {
    name: "Restaurant SEO",
    blurb: "Get found on Google Search and Maps by hungry locals.",
  },
  Marketing: {
    name: "Restaurant marketing",
    blurb: "Ideas that fill tables and bring guests back.",
  },
  Traffic: {
    name: "Traffic and new customers",
    blurb: "Where guests come from and how to get more of them.",
  },
  Sales: {
    name: "Sales and profit",
    blurb: "Levers that grow revenue and keep more of every order.",
  },
  Tools: {
    name: "About the Restaurant Score",
    blurb: "How your score works and what it measures.",
  },
};

const DATE = "2026-12-02";

export const GUIDES: readonly SitePage[] = [
  {
    path: "/restaurant-seo",
    title: "Restaurant SEO: The Complete Local Guide",
    label: "Restaurant SEO guide",
    topic: "SEO",
    description:
      "A practical restaurant SEO guide: optimize your Google Business Profile, website, menu, reviews and local listings to show up when nearby diners search.",
    published: DATE,
    updated: DATE,
  },
  {
    path: "/restaurant-website-checklist",
    title: "Restaurant Website Checklist",
    label: "Restaurant website checklist",
    topic: "SEO",
    description:
      "A free, ungated restaurant website checklist covering speed, ordering, Google Business Profile, reviews, email capture and more. Check your site in 10 minutes.",
    published: DATE,
    updated: DATE,
  },
  {
    path: "/restaurant-marketing-ideas",
    title: "15 Restaurant Marketing Ideas to Fill Tables",
    label: "Restaurant marketing ideas",
    topic: "Marketing",
    description:
      "Fifteen practical restaurant marketing ideas, from Google and social media to email, loyalty and local partnerships, with how to start each one this week.",
    published: DATE,
    updated: DATE,
  },
  {
    path: "/get-more-restaurant-customers",
    title: "How to Get More Restaurant Customers",
    label: "Get more restaurant customers",
    topic: "Traffic",
    description:
      "Where restaurant customers come from and how to get more of them online and in person: be found, be chosen, be easy to order from, and be remembered.",
    published: DATE,
    updated: DATE,
  },
  {
    path: "/increase-restaurant-sales",
    title: "How to Increase Restaurant Sales",
    label: "Increase restaurant sales",
    topic: "Sales",
    description:
      "Nine levers that grow restaurant sales without guesswork: more guests, bigger checks, more visits, more channels, and lower commissions.",
    published: DATE,
    updated: DATE,
  },
  {
    path: "/direct-ordering-vs-delivery-apps",
    title: "Direct Ordering vs. Delivery Apps Calculator",
    label: "Direct ordering vs. delivery apps",
    topic: "Sales",
    description:
      "See what delivery-app commissions cost your restaurant each year, and what you could keep by moving regulars to direct online ordering. Free calculator.",
    published: DATE,
    updated: DATE,
  },
  {
    path: "/google-business-profile-for-restaurants",
    title: "Google Business Profile for Restaurants",
    label: "Google Business Profile for restaurants",
    topic: "SEO",
    description:
      "A step-by-step Google Business Profile checklist for restaurants: categories, hours, menu and order links, photos, attributes and the mistakes that get listings suspended.",
    published: DATE,
    updated: DATE,
    inFooter: false,
  },
  {
    path: "/get-more-google-reviews-for-restaurants",
    title: "Get More Google Reviews for Your Restaurant",
    label: "Get more Google reviews",
    topic: "Marketing",
    description:
      "How to ask restaurant guests for Google reviews the right way, what Google's rules allow, and how to reply to praise and complaints.",
    published: DATE,
    updated: DATE,
    inFooter: false,
  },
  {
    path: "/restaurant-menu-seo",
    title: "Restaurant Menu SEO: HTML vs. PDF Menus",
    label: "Restaurant menu SEO",
    topic: "SEO",
    description:
      "Should your restaurant menu be HTML or a PDF? How to build a menu page that loads fast, gets found for dishes, and works on every phone, with a structured-data example.",
    published: DATE,
    updated: DATE,
    inFooter: false,
  },
  {
    path: "/restaurant-website-speed",
    title: "Restaurant Website Speed and Core Web Vitals",
    label: "Restaurant website speed",
    topic: "SEO",
    description:
      "Why slow restaurant websites lose orders, what Core Web Vitals measure, and the fixes that matter most: images, video, widgets, fonts and hosting.",
    published: DATE,
    updated: DATE,
    inFooter: false,
  },
  {
    path: "/restaurant-marketing-miami",
    title: "Restaurant Marketing in Miami: A Local Guide",
    label: "Restaurant marketing in Miami",
    topic: "Traffic",
    description:
      "How Miami restaurants get found: neighborhood search, English and Spanish queries, visitors using maps, seasonal peaks, hurricane-season hours and local press.",
    published: DATE,
    updated: DATE,
    inFooter: false,
  },
  {
    path: "/how-we-score",
    title: "How the Restaurant Score Works",
    label: "How we score",
    topic: "Tools",
    description:
      "See exactly how the Restaurant Score is calculated: the seven areas we check, the data behind each one, and what “Not measured” means.",
    published: DATE,
    updated: DATE,
  },
];

/** The guides hub page. */
export const HUB_PAGE: SitePage = {
  path: "/guides",
  title: "Restaurant SEO, Marketing and Sales Guides",
  label: "All guides",
  topic: "Tools",
  description:
    "Free guides for restaurant owners on SEO, marketing, getting more customers and increasing sales, from the team behind the Restaurant Score.",
  published: DATE,
  updated: DATE,
};

/** The site-wide share card (src/app/opengraph-image.tsx). */
const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${BRAND.name} — free restaurant website audit`,
};

/** Metadata (title, description, canonical, social) for a page in the registry. */
export function pageMetadata(page: SitePage): Metadata {
  const url = absoluteUrl(page.path);
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      siteName: BRAND.name,
      type: "article",
      locale: "en_US",
      publishedTime: page.published,
      modifiedTime: page.updated,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [SHARE_IMAGE.url],
    },
  };
}

export function absoluteUrl(path: string): string {
  return path === "/" ? BRAND.url : `${BRAND.url}${path}`;
}

/** FAQ shown on the home page. The same list drives the FAQPage markup. */
export const HOME_FAQ: readonly { q: string; a: string }[] = [
  {
    q: "What is the Restaurant Score?",
    a: "It is a score out of 100 that shows how well your restaurant's website and online presence turn searches into orders. It combines seven areas: website performance, conversion, online ordering, local SEO, reputation, retention and brand content. Higher is better.",
  },
  {
    q: "Is the restaurant website audit really free?",
    a: "Yes. You can run the audit and see your score, how you rank against nearby restaurants and your top fix without giving us anything. To unlock the full action plan we ask for your contact details, and Creative Mindworks, the marketing agency behind the tool, may follow up about your report.",
  },
  {
    q: "What does the audit check?",
    a: "We load your public homepage and up to two menu or order pages, run Google's mobile speed test, and look up your Google Business Profile, reviews and nearby competitors. Then we score seven areas and show you your biggest gaps and the fixes that matter most.",
  },
  {
    q: "How is the score calculated?",
    a: "Each area is worth a set number of points (online ordering and conversion are worth 20 each, for example). We score each area from signals we actually measured and add them up. The How we score page has the full breakdown.",
  },
  {
    q: "Why does an area say “Not measured”?",
    a: "We only score what we can actually see. If your site builds its pages with JavaScript, if Google's speed test times out, or if we can't match your Google listing, we mark that area “Not measured” and base your score on the rest instead of guessing.",
  },
  {
    q: "Does the report estimate my revenue?",
    a: "No. We can't see your sales, so we don't guess them. If we find you take orders only through delivery apps, the report includes a calculator where you enter your own monthly delivery-app sales and it shows the commissions that implies, using a typical 15% to 30% range. The number comes from your input, not from us.",
  },
  {
    q: "Do I need online ordering to score well?",
    a: "No. Online ordering is one of seven areas. A reservation-driven restaurant can still score well through conversion, local SEO, reputation and brand content. If you do take orders, owning that channel instead of relying only on delivery apps usually helps.",
  },
  {
    q: "Which restaurants is it for?",
    a: "Independent restaurants, cafés, bars and small restaurant groups with a public website. Enter your city so we match the right Google listing.",
  },
];

/**
 * schema.org graph for the home page. The tool (WebApplication) and its site
 * belong to "My Restaurant Score"; Creative Mindworks is the parent agency.
 */
export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${BRAND.url}/#website`,
        url: BRAND.url,
        name: BRAND.name,
        inLanguage: "en-US",
        publisher: { "@id": `${BRAND.url}/#org` },
      },
      {
        "@type": "Organization",
        "@id": `${BRAND.url}/#org`,
        name: BRAND.name,
        url: BRAND.url,
        logo: {
          "@type": "ImageObject",
          url: `${BRAND.url}/brand/icon.png`,
          width: 256,
          height: 256,
        },
        parentOrganization: { "@id": `${BRAND.url}/#cmw` },
      },
      {
        "@type": "Organization",
        "@id": `${BRAND.url}/#cmw`,
        name: BRAND.parent.name,
        legalName: BRAND.parent.legalName,
        url: BRAND.parent.url,
        email: BRAND.contactEmail,
      },
      {
        "@type": "WebApplication",
        "@id": `${BRAND.url}/#app`,
        name: BRAND.name,
        url: BRAND.url,
        description:
          "Free restaurant website audit that scores your website, online ordering, local SEO and reputation, and benchmarks you against nearby restaurants.",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": `${BRAND.url}/#org` },
      },
    ],
  };
}

export function faqGraph() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** Article + breadcrumb markup for a guide page. */
export function articleGraph(page: SitePage) {
  const url = absoluteUrl(page.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: page.title,
        description: page.description,
        url,
        mainEntityOfPage: url,
        datePublished: page.published,
        dateModified: page.updated,
        inLanguage: "en-US",
        author: { "@id": `${BRAND.url}/#org` },
        publisher: { "@id": `${BRAND.url}/#org` },
        image: `${BRAND.url}/opengraph-image`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BRAND.url },
          { "@type": "ListItem", position: 2, name: page.label, item: url },
        ],
      },
    ],
  };
}
