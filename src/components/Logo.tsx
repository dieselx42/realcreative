import { BRAND } from "@/lib/brand";

/**
 * The brand logo (growth-chart + cloche mark in a score ring, with the
 * MyRestaurantScore.com wordmark). PNGs in /public/brand are trimmed tightly, so
 * the rendered height maps directly to the visible logo.
 * `variant="dark"` is the white-text version for dark backgrounds.
 */
export function Logo({
  className,
  variant = "light",
  compact = false,
}: {
  className?: string;
  variant?: "light" | "dark";
  /** Tighter size for headers/nav. */
  compact?: boolean;
}) {
  const size = className ?? (compact ? "h-11 sm:h-16" : "h-12");
  const src = variant === "dark" ? "/brand/logo-dark.png" : "/brand/logo.png";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={BRAND.name}
      width={1200}
      height={218}
      className={`w-auto ${size}`}
    />
  );
}

/** The standalone mark (no wordmark), e.g. for compact spots. */
export function ScoreMark({ className = "h-7 w-7" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/icon.png" alt="" aria-hidden="true" className={className} />;
}
