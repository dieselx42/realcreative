import type { Metadata } from "next";

import { LegalPage } from "@/components/LegalPage";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${BRAND.name} collects, uses and protects your information.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 2, 2026">
      <p>
        {BRAND.name} (&ldquo;the Service&rdquo;) is a free restaurant website
        audit operated by {BRAND.parent.legalName} (&ldquo;{BRAND.parent.name},&rdquo;
        &ldquo;we,&rdquo; &ldquo;us&rdquo;). This policy explains what we collect when you
        use {BRAND.domain}, how we use it, and the choices you have.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>What you enter to get a score:</strong> your restaurant name,
          website address, city, and (optionally) your main business goal.
        </li>
        <li>
          <strong>What you enter to unlock the full report:</strong> your name,
          email address, phone number, and number of locations.
        </li>
        <li>
          <strong>Public information about your restaurant:</strong> to build
          your score we retrieve public data such as your website&rsquo;s content
          and performance, your public Google Business Profile details
          (rating, reviews, hours, photos), and the public ratings of nearby
          restaurants.
        </li>
        <li>
          <strong>Standard technical data:</strong> like most websites, our
          hosting provider logs your IP address, browser type and the pages you
          request. We do not set advertising cookies on the Service.
          We also use Google Analytics to measure how the Service is used (see
          &ldquo;Analytics&rdquo; below).
        </li>
      </ul>

      <h2>How we use your information</h2>
      <ul>
        <li>To generate your score, benchmark and recommendations.</li>
        <li>To email you your report and respond to your requests.</li>
        <li>
          To contact you by email or phone about {BRAND.parent.name}&rsquo;s
          marketing services for restaurants. You can opt out at any time.
        </li>
        <li>To operate, secure and improve the Service, and to prevent abuse.</li>
        <li>To comply with legal obligations.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>
        We do not sell your personal information. We share it only with service
        providers that help us run the Service, under their own privacy terms:
      </p>
      <ul>
        <li>Vercel &mdash; website hosting.</li>
        <li>Supabase &mdash; database storage for scans and leads.</li>
        <li>
          Google (PageSpeed Insights) and DataForSEO &mdash; website performance
          and public business-listing data about the restaurant you submit.
        </li>
        <li>
          Anthropic &mdash; to write your recommendations. We send your
          restaurant name and the audit findings, not your contact details.
        </li>
        <li>Resend &mdash; email delivery.</li>
        <li>Google (Google Analytics) &mdash; aggregated website usage statistics.</li>
        <li>thum.io &mdash; a screenshot of the website address you submit.</li>
      </ul>
      <p>
        We may also disclose information if required by law, or in connection
        with a merger, sale or reorganization of our business.
      </p>

      <h2>Analytics</h2>
      <p>
        We use Google Analytics 4 to understand which pages are visited, how
        visitors find the Service, and whether the audit is working for people.
        It uses cookies or similar identifiers and receives your approximate
        location, device and browser information, the pages you view and the
        buttons you click. We do not send your restaurant name, website
        address, city or contact details to Google Analytics, and we do not use
        it for advertising or turn on Google&rsquo;s advertising features. For
        visitors in the European Economic Area, the United Kingdom and
        Switzerland, analytics cookies are switched off. You can also block
        analytics with your browser&rsquo;s privacy settings, or by installing
        Google&rsquo;s{" "}
        <a
          href="https://tools.google.com/dlpage/gaoptout"
          target="_blank"
          rel="noopener noreferrer"
        >
          Analytics opt-out browser add-on
        </a>
        .
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep scan and lead information for as long as we need it to follow up
        with you and operate the Service, and then delete or anonymize it. You
        can ask us to delete it sooner (see below).
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>Unsubscribe from marketing emails using the link in the email, or by replying to ask us to stop.</li>
        <li>
          Ask to access, correct or delete your information by emailing{" "}
          <a href={`mailto:${BRAND.contactEmail}`}>{BRAND.contactEmail}</a>.
          Depending on where you live, you may have additional rights under
          local privacy laws, and we will honor valid requests.
        </li>
      </ul>

      <h2>Security</h2>
      <p>
        We use reasonable technical and organizational measures to protect your
        information. No method of transmission or storage is completely secure,
        so we cannot guarantee absolute security.
      </p>

      <h2>Children</h2>
      <p>
        The Service is a business tool intended for adults. We do not knowingly
        collect information from children under 18.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The &ldquo;Last updated&rdquo; date above
        shows when it last changed.
      </p>

      <h2>Contact us</h2>
      <p>
        {BRAND.parent.legalName}
        <br />
        <a href={`mailto:${BRAND.contactEmail}`}>{BRAND.contactEmail}</a>
        <br />
        <a href={BRAND.parent.url}>{BRAND.parent.url.replace("https://", "")}</a>
      </p>
    </LegalPage>
  );
}
