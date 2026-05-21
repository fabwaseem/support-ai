import { ImageResponse } from "next/og";

import { BRAND } from "@/lib/brand";

export const alt = `${BRAND.name} — ${BRAND.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #0a0a12 0%, #12102a 50%, #0d1520 100%)",
          color: "#fff",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "#0066ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            V
          </div>
          <span style={{ fontSize: 36, fontWeight: 700 }}>{BRAND.name}</span>
        </div>
        <p
          style={{
            fontSize: 56,
            fontWeight: 800,
            lineHeight: 1.15,
            margin: 0,
            maxWidth: 900,
          }}
        >
          {BRAND.tagline}
        </p>
        <p
          style={{
            fontSize: 26,
            color: "rgba(255,255,255,0.65)",
            marginTop: 28,
            maxWidth: 820,
            lineHeight: 1.4,
          }}
        >
          {BRAND.shortDescription}
        </p>
      </div>
    ),
    { ...size },
  );
}
