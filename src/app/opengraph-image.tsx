import { ImageResponse } from "next/og";

import { BRAND } from "@/lib/brand";
import { OG_LOGO } from "@/lib/og-logo";

export const alt = `${BRAND.name} — free restaurant website audit`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card (also reused as the Twitter card). */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f172a",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={OG_LOGO.src}
            width={400}
            height={Math.round((400 * OG_LOGO.height) / OG_LOGO.width)}
            alt={BRAND.name}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.08,
              color: "#ffffff",
              maxWidth: 980,
            }}
          >
            Is your restaurant website costing you orders?
          </div>
          <div style={{ display: "flex", fontSize: 32, color: "#cbd5e1", marginTop: 28, maxWidth: 940 }}>
            Get your free score out of 100 and see how you rank against nearby restaurants.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              background: "#f97316",
              color: "#ffffff",
              fontSize: 30,
              fontWeight: 700,
              padding: "16px 34px",
              borderRadius: 14,
            }}
          >
            Get my free score
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#94a3b8" }}>{BRAND.domain}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
