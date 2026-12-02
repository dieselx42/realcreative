import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/LegalPage";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `The terms that apply when you use ${BRAND.name}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="December 2, 2026">
      <p>
        These terms govern your use of {BRAND.name} (&ldquo;the Service&rdquo;) at{" "}
        {BRAND.domain}, operated by {BRAND.parent.legalName} (&ldquo;{BRAND.parent.name},&rdquo;
        &ldquo;we,&rdquo; &ldquo;us&rdquo;). By using the Service you agree to them. If you do
        not agree, please do not use it.
      </p>

      <h2>The Service</h2>
      <p>
        The Service is a free tool that analyzes a restaurant&rsquo;s public online
        presence and produces a score, a comparison with nearby restaurants,
        revenue estimates and recommendations. Results come from automated checks
        of public data and from assumptions we state in the report.
      </p>

      <h2>Scores and estimates are not guarantees</h2>
      <p>
        Scores, benchmarks, revenue figures and recommendations are informational
        estimates. They may be incomplete or inaccurate, and we do not promise any
        particular business result from acting on them. Your actual results will
        depend on many factors outside our control.
      </p>

      <h2>Your responsibilities</h2>
      <ul>
        <li>Provide accurate information, and only submit a website you own, operate, or are authorized to evaluate.</li>
        <li>
          Do not misuse the Service: no scraping, automated or excessive
          requests, attempts to bypass limits or security, or attempts to reach
          non-public areas.
        </li>
        <li>Do not use the Service in violation of any law.</li>
      </ul>

      <h2>Communications</h2>
      <p>
        When you unlock a full report you agree that we may contact you by email
        or phone about your report and about {BRAND.parent.name}&rsquo;s services. You
        can opt out at any time. See our <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>Third-party data and trademarks</h2>
      <p>
        The Service uses data from third parties such as Google. Third-party
        names and trademarks belong to their owners, and we are not affiliated
        with or endorsed by them.
      </p>

      <h2>Intellectual property</h2>
      <p>
        The Service, including its design, scoring method and branding, belongs
        to {BRAND.parent.name}. You keep ownership of the information you submit,
        and you give us permission to use it to provide the Service and as
        described in our Privacy Policy.
      </p>

      <h2>Disclaimer of warranties</h2>
      <p>
        The Service is provided &ldquo;as is&rdquo; and &ldquo;as available,&rdquo; without
        warranties of any kind, whether express or implied, including
        merchantability, fitness for a particular purpose, accuracy and
        non-infringement.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, {BRAND.parent.name} will not be liable
        for any indirect, incidental, special, consequential or punitive damages,
        or for lost profits or revenue, arising from your use of the Service.
        Our total liability for any claim relating to the Service is limited to
        $100.
      </p>

      <h2>Changes and termination</h2>
      <p>
        We may change, suspend or discontinue the Service, or update these terms,
        at any time. Continued use after a change means you accept the updated
        terms.
      </p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by the laws of the State of Florida, without
        regard to its conflict-of-laws rules. Disputes will be brought in the
        state or federal courts located in Florida.
      </p>

      <h2>Contact us</h2>
      <p>
        {BRAND.parent.legalName}
        <br />
        <a href={`mailto:${BRAND.contactEmail}`}>{BRAND.contactEmail}</a>
      </p>
    </LegalPage>
  );
}
