import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// Generated once at build time and served as a static PNG.
export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#f0fdfa",
          color: "#0f172a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 32 32">
            <path d="M16 2 4 6.5v8.2C4 22.3 9.1 28 16 30c6.9-2 12-7.7 12-15.3V6.5L16 2Z" fill="#0f766e" />
            <path
              d="m10.5 16.2 3.8 3.8 7.4-7.6"
              fill="none"
              stroke="#fff"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div style={{ fontSize: 56, fontWeight: 700 }}>{site.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.1, maxWidth: 940 }}>
            {site.tagline}
          </div>
          <div style={{ fontSize: 32, color: "#475569" }}>
            Six insurers · Sort by price or excess · Compare side by side
          </div>
        </div>
        <div style={{ fontSize: 24, color: "#475569" }}>Portfolio demo · fictional brand · mock data</div>
      </div>
    ),
    size,
  );
}
