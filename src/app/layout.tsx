import type { Metadata, Viewport } from "next";

import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { PageViewTracker } from "@/components/PageViewTracker";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const TITLE = `${BRAND.name} — Free Restaurant Website Audit`;
const DESCRIPTION =
  "Free restaurant website audit: see your score out of 100, how you rank against nearby restaurants, and what website gaps cost you each month.";

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: {
    default: TITLE,
    template: `%s | ${BRAND.name}`,
  },
  description: DESCRIPTION,
  applicationName: BRAND.name,
  // Google Search Console ownership (phillip@creativemindworks.com).
  verification: { google: "cliYcU64B9yhZ6NkM-QsP__lGzOEjYGsknwGzBYRwpI" },
  openGraph: {
    title: TITLE,
    description:
      "See how your restaurant compares to nearby competitors and which website fixes will win back the most orders.",
    url: BRAND.url,
    siteName: BRAND.name,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description:
      "See how your restaurant compares to nearby competitors and which website fixes will win back the most orders.",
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
      <head>
        <GoogleAnalytics />
      </head>
      <body>
        {children}
        <PageViewTracker />
      </body>
    </html>
  );
}
