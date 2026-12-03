import Link from "next/link";

import { BRAND } from "@/lib/brand";
import { GUIDES } from "@/lib/seo";

/** Shared site footer: copyright, parent-agency credit, and legal links. */
export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <nav
        aria-label="Guides"
        className="container-page flex flex-wrap justify-center gap-x-6 gap-y-2 pt-8 text-sm font-medium text-ink-soft"
      >
        <Link href="/guides" className="hover:text-ink">
          All guides
        </Link>
        {GUIDES.filter((g) => g.inFooter !== false).map((g) => (
          <Link key={g.path} href={g.path} className="hover:text-ink">
            {g.label}
          </Link>
        ))}
      </nav>
      <div className="container-page flex flex-col items-center justify-between gap-3 py-8 text-center text-sm text-ink-muted sm:flex-row sm:gap-2 sm:text-left">
        <span>
          © {new Date().getFullYear()} {BRAND.name} · a free tool by{" "}
          <a
            href={BRAND.parent.url}
            className="font-medium text-ink-soft hover:text-ink"
            target="_blank"
            rel="noopener"
          >
            {BRAND.parent.name}
          </a>
        </span>
        <nav aria-label="Legal" className="flex gap-5">
          <Link href="/privacy" className="hover:text-ink">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-ink">
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
