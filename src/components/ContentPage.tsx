import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { BRAND } from "@/lib/brand";
import { GUIDES, articleGraph, type SitePage } from "@/lib/seo";

function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Shared layout for the SEO guide pages (matches the home header and footer). */
export function ContentPage({
  page,
  heading,
  lead,
  children,
}: {
  page: SitePage;
  heading: string;
  lead: string;
  children: React.ReactNode;
}) {
  const related = [
    ...GUIDES.filter((g) => g.path !== page.path && g.topic === page.topic),
    ...GUIDES.filter((g) => g.path !== page.path && g.topic !== page.topic),
  ].slice(0, 4);
  return (
    <main className="min-h-screen">
      <JsonLd data={articleGraph(page)} />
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

      <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <span aria-hidden> / </span>
          <span className="text-ink-soft">{page.label}</span>
        </nav>

        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
          {heading}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">{lead}</p>
        <p className="mt-3 text-sm text-ink-muted">
          By the{" "}
          <a
            href={BRAND.parent.url}
            target="_blank"
            rel="noopener"
            className="font-medium text-ink-soft hover:text-ink"
          >
            {BRAND.parent.name}
          </a>{" "}
          team · Updated {formatDate(page.updated)}
        </p>

        <div className="mt-8 space-y-4 leading-relaxed text-ink-soft [&_a]:font-medium [&_a]:text-brand-700 [&_a]:underline [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-ink [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
          {children}
        </div>

        <aside className="mt-12 rounded-2xl border border-brand-200 bg-brand-50 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-ink">
            See how your restaurant scores, free
          </h2>
          <p className="mt-2 text-ink-soft">
            Enter your website and city to get your Restaurant Score out of 100,
            see how you rank against nearby restaurants, and get your top fix.
            No email needed to see your score.
          </p>
          <Link href="/#score" className="btn-primary mt-4">
            Get my free score
          </Link>
        </aside>

        {related.length > 0 ? (
          <nav aria-label="Related guides" className="mt-10">
            <h2 className="text-lg font-bold text-ink">More for restaurant owners</h2>
            <ul className="mt-3 space-y-2">
              {related.map((g) => (
                <li key={g.path}>
                  <Link
                    href={g.path}
                    className="font-medium text-brand-700 underline"
                  >
                    {g.label}
                  </Link>
                  <span className="block text-sm text-ink-muted">
                    {g.description}
                  </span>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </article>

      <SiteFooter />
    </main>
  );
}
