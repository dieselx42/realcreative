/**
 * Single source of truth for the product's name and identity. Change it here
 * and it updates everywhere (headers, emails, metadata, print).
 */
export const BRAND = {
  /** Product name, spaced for prose. */
  name: "My Restaurant Score",
  /** Wordmark pieces for the styled logo: prefix + highlighted + suffix. */
  wordmark: { prefix: "My", highlight: "Restaurant", suffix: "Score" },
  /** What the number itself is called. */
  scoreName: "Restaurant Score",
  domain: "myrestaurantscore.com",
  /**
   * Canonical origin. The apex domain 308-redirects to www on Vercel, so www is
   * the canonical host used for metadata, sitemap, canonical tags and emails.
   */
  url: "https://www.myrestaurantscore.com",
  /** The agency behind the tool. */
  parent: {
    name: "Creative Mindworks",
    legalName: "Creative Mindworks Marketing LLC",
    url: "https://creativemindworks.com",
  },
  /** Where lead alerts go and where "book a call" falls back to. */
  contactEmail: "phillip@creativemindworks.com",
} as const;

/**
 * The "Schedule a Free Growth Review" destination: a scheduling link when
 * NEXT_PUBLIC_CALENDLY_URL is set, otherwise an email to the team.
 */
export const BOOKING_FALLBACK_HREF = `mailto:${BRAND.contactEmail}?subject=${encodeURIComponent(
  "Free Growth Review",
)}`;
