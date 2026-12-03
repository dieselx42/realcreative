import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { Logo } from "@/components/Logo";
import { ScanStartForm } from "@/components/ScanStartForm";
import { SiteFooter } from "@/components/SiteFooter";
import { BRAND } from "@/lib/brand";
import { SCORE_CATEGORIES } from "@/lib/scoring/categories";
import { GUIDES, HOME_FAQ, faqGraph, siteGraph } from "@/lib/seo";

const HERO_BENEFITS = [
  {
    icon: "🏆",
    title: "See how you rank against nearby restaurants",
    desc: "Your Google rating and reviews, benchmarked against local competitors.",
  },
  {
    icon: "💸",
    title: "See what delivery apps cost you",
    desc: "Enter your own delivery-app sales to see the commissions you pay, and what you'd keep by moving orders direct.",
  },
  {
    icon: "✅",
    title: "Get your action plan",
    desc: "Five AI-tailored fixes for your restaurant, ranked by impact.",
  },
];

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const HOW_IT_WORKS = [
  {
    title: "Enter your website and city",
    desc: "Tell us your restaurant's website and where it is, so we match the right Google listing.",
  },
  {
    title: "We scan your site and your listing",
    desc: "We read your public site, run Google's mobile speed test, and look up your Google Business Profile, reviews and nearby competitors.",
  },
  {
    title: "Get your score and your fixes",
    desc: "See your score out of 100, how you rank locally, your strongest and weakest areas, and the fixes that matter most.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <JsonLd data={siteGraph()} />
      <JsonLd data={faqGraph()} />
      <header className="border-b border-slate-200 bg-white">
        <div className="container-page flex h-16 items-center justify-between sm:h-20">
          <Logo compact />
          <a href="#score" className="btn-secondary hidden sm:inline-flex">
            Get my score
          </a>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-b from-white to-slate-50">
        <div className="container-page grid gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="flex flex-col justify-center">
            <span className="mb-4 inline-flex w-fit items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700">
              Free website audit for restaurants
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
              Find out if your restaurant website is costing you orders.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-soft">
              Get your {BRAND.scoreName} based on your website, online ordering,
              SEO, reviews, and how you stack up against nearby restaurants.
            </p>

            <ul className="mt-8 space-y-4">
              {HERO_BENEFITS.map((benefit) => (
                <li key={benefit.title} className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-brand-100 text-base"
                  >
                    {benefit.icon}
                  </span>
                  <span>
                    <h3 className="font-semibold text-ink">
                      {benefit.title}
                    </h3>
                    <span className="block text-sm text-ink-muted">
                      {benefit.desc}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-6 text-sm text-ink-muted">
              <span className="font-medium text-ink-soft">What we check:</span>{" "}
              {SCORE_CATEGORIES.map((c, i) => (
                <span key={c.label}>
                  {i > 0 ? " · " : ""}
                  <span className="whitespace-nowrap">{c.label}</span>
                </span>
              ))}
            </p>
          </div>

          <div id="score" className="lg:pl-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
              <h2 className="text-xl font-bold text-ink">
                Score my website
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                See your score and how you rank against nearby restaurants —
                instantly, no email required.
              </p>
              <div className="mt-6">
                <ScanStartForm />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16" aria-labelledby="measures-heading">
        <div className="container-page">
          <h2
            id="measures-heading"
            className="text-3xl font-extrabold tracking-tight text-ink"
          >
            What your Restaurant Score measures
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Seven areas, 100 points. We only score what we can actually see, and
            we tell you when something couldn&rsquo;t be measured.{" "}
            <Link
              href="/how-we-score"
              className="font-medium text-brand-700 underline"
            >
              See exactly how it works
            </Link>
            .
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SCORE_CATEGORIES.map((c) => (
              <li
                key={c.key}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold text-ink">{c.label}</h3>
                  <span className="text-sm font-semibold text-brand-700">
                    {c.maxPoints} pts
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {c.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-slate-50 py-16" aria-labelledby="how-heading">
        <div className="container-page">
          <h2
            id="how-heading"
            className="text-3xl font-extrabold tracking-tight text-ink"
          >
            How it works
          </h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden
                  className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-brand-600 font-bold text-white"
                >
                  {i + 1}
                </span>
                <span>
                  <h3 className="font-semibold text-ink">{step.title}</h3>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
                    {step.desc}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-8">
            <a href="#score" className="btn-primary">
              Get my free score
            </a>
          </p>
        </div>
      </section>

      <section className="bg-white py-16" aria-labelledby="guides-heading">
        <div className="container-page">
          <h2
            id="guides-heading"
            className="text-3xl font-extrabold tracking-tight text-ink"
          >
            Free guides for restaurant owners
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Restaurant SEO, marketing, getting more customers and increasing
            sales, with no signup required.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDES.filter((g) => g.topic !== "Tools")
              .slice(0, 6)
              .map((g) => (
                <li key={g.path}>
                  <Link
                    href={g.path}
                    className="block h-full rounded-2xl border border-slate-200 p-5 transition hover:border-brand-300 hover:shadow-md"
                  >
                    <span className="font-semibold text-ink">{g.title}</span>
                    <span className="mt-2 block text-sm leading-relaxed text-ink-muted">
                      {g.description}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
          <p className="mt-6">
            <Link
              href="/guides"
              className="font-medium text-brand-700 underline"
            >
              Browse all guides
            </Link>
          </p>
        </div>
      </section>

      <section
        className="bg-slate-50 py-16"
        aria-labelledby="faq-heading"
        id="faq"
      >
        <div className="container-page max-w-3xl">
          <h2
            id="faq-heading"
            className="text-3xl font-extrabold tracking-tight text-ink"
          >
            Frequently asked questions
          </h2>
          <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {HOME_FAQ.map((item) => (
              <details key={item.q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                  {item.q}
                  <span
                    aria-hidden
                    className="text-brand-700 transition group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-ink-soft">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
