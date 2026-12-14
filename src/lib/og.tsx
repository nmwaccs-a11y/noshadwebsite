import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** Shared Open Graph card: furnace black, copper wire, big serif title. */
export function ogImage({ eyebrow, title }: { eyebrow: string; title: string }) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "radial-gradient(70% 90% at 80% 110%, #2631b6 0%, #11142b 60%)",
        color: "#ede4d8",
        fontFamily: "serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          fontSize: 26,
          letterSpacing: 6,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 44,
            border: "4px solid #bbc1ff",
            display: "flex",
          }}
        />
        NOSHAD METAL WORKS · EST. 1976
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 26, letterSpacing: 5, color: "#bbc1ff", fontFamily: "sans-serif" }}>
          {eyebrow.toUpperCase()}
        </div>
        <div style={{ fontSize: 96, lineHeight: 1, maxWidth: 1000 }}>{title}</div>
      </div>
      <div
        style={{
          height: 4,
          width: "100%",
          background: "linear-gradient(90deg, #2935dd, #bbc1ff, #f4f2ec)",
          display: "flex",
        }}
      />
    </div>,
    ogSize,
  );
}
