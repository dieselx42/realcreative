import type { Metadata } from "next";

// Every scan report is personal, thin and unique-by-URL: keep it out of search.
export const metadata: Metadata = {
  title: "Your Restaurant Score",
  robots: { index: false, follow: false },
};

export default function ResultsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
