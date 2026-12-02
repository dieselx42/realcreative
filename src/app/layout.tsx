import type { Metadata, Viewport } from "next";

import { BRAND } from "@/lib/brand";
import "./globals.css";

const DESCRIPTION =
  "Free restaurant website audit: see your score out of 100, how you rank against nearby restaurants, and what website gaps cost you each month.";

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: {
    default: `${BRAND.name} — free restaurant website audit`,
    template: `%s | ${BRAND.name}`,
  },
  description: DESCRIPTION,
  applicationName: BRAND.name,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${BRAND.name} — free restaurant website audit`,
    description:
      "See how your restaurant compares to nearby competitors and what your website gaps are costing you.",
    url: BRAND.url,
    siteName: BRAND.name,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — free restaurant website audit`,
    description:
      "See how your restaurant compares to nearby competitors and what your website gaps are costing you.",
  },
};

export const viewport: Viewport = {
  themeColor: "#f97316",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
