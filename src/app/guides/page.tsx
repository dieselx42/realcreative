import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { BRAND } from "@/lib/brand";
import {
  GUIDES,
  HUB_PAGE,
  TOPIC_INFO,
  absoluteUrl,
  pageMetadata,
  type GuideTopic,
} from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata(HUB_PAGE),
  openGraph: {
    ...pageMetadata(HUB_PAGE).openGraph,
    type: "website",
  },
};

const TOPIC_ORDER: GuideTopic[] = ["SEO", "Marketing", "Traffic", "Sales", "Tools"];

const HUB_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${absoluteUrl(HUB_PAGE.path)}#page`,
      url: absoluteUrl(HUB_PAGE.path),
      name: HUB_PAGE.title,
      description: HUB_PAGE.description,
      inLanguage: "en-US",
      isPartOf: { "@id": `${BRAND.url}/#website` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: GUIDES.map((g, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: absoluteUrl(g.path),
          name: g.title,
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BRAND.url },
        {
          "@type": "ListItem",
          position: 2,
          name: HUB_PAGE.label,
          item: absoluteUrl(HUB_PAGE.path),
        },
      ],
    },
  ],
};

export default function GuidesHubPage() {
  return (
    <main className="min-h-screen">
      <JsonLd data={HUB_GRAPH} />
      <header className="border-b border-slate-200 bg-white">
        <div className="container-page flex h-16 items-center justify-between sm:h-20">
          <Link href="/" aria-label="My Restaurant Score home">
            <Logo compact />
          </Link>
          <Link href="/#score" className="btn-secondary hidden sm:inline-flex">
            Get my score
          </Link>
        </div>
      </header>

      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <span aria-hidden> / </span>
          <span className="text-ink-soft">{HUB_PAGE.label}</span>
        </nav>

        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
          Restaurant SEO, Marketing and Sales Guides
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Free, practical guides for restaurant owners on getting found online,
          filling tables, bringing guests back and keeping more of every order.
          Written by the {BRAND.parent.name} team.
        </p>

        <div className="mt-10 space-y-12">
          {TOPIC_ORDER.map((topic) => {
            const guides = GUIDES.filter((g) => g.topic === topic);
            if (guides.length === 0) return null;
            const info = TOPIC_INFO[topic];
            return (
              <section key={topic} aria-labelledby={`topic-${topic}`}>
                <h2
                  id={`topic-${topic}`}
                  className="text-2xl font-bold text-ink"
                >
                  {info.name}
                </h2>
                <p className="mt-1 text-ink-muted">{info.blurb}</p>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {guides.map((g) => (
                    <li key={g.path}>
                      <Link
                        href={g.path}
                        className="block h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
                      >
                        <span className="text-lg font-semibold text-ink">
                          {g.title}
                        </span>
                        <span className="mt-2 block text-sm leading-relaxed text-ink-muted">
                          {g.description}
                        </span>
                        <span className="mt-3 block text-sm font-semibold text-brand-700">
                          Read the guide &rarr;
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <aside className="mt-14 rounded-2xl border border-brand-200 bg-brand-50 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-ink">
            Not sure where to start? Get your free score.
          </h2>
          <p className="mt-2 text-ink-soft">
            Enter your website and city to see your Restaurant Score out of 100,
            how you rank against nearby restaurants, and your top fix.
          </p>
          <Link href="/#score" className="btn-primary mt-4">
            Get my free score
          </Link>
        </aside>
      </div>

      <SiteFooter />
    </main>
  );
}
