import Link from "next/link";

import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";

/** Shared layout for the Privacy and Terms pages (matches the home header). */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen">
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

      <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">Last updated: {updated}</p>
        <div className="mt-8 space-y-4 leading-relaxed text-ink-soft [&_a]:font-medium [&_a]:text-brand-700 [&_a]:underline [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
          {children}
        </div>
      </article>

      <SiteFooter />
    </main>
  );
}
