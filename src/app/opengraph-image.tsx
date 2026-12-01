import { ImageResponse } from "next/og";

// Default image when the site or a page without its own photo is shared (WhatsApp, Facebook...).
export const alt = "YM Textiles: hoodies, jackets, tracksuits and work wear, stocked in the UK";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(circle at 30% 20%, #0a7fe0, #055cb4 55%, #0b1b33)",
        color: "#fbfcfe",
        fontFamily: "serif",
      }}
    >
      <div style={{ fontSize: 96, letterSpacing: 24 }}>YM TEXTILES</div>
      <div style={{ marginTop: 24, fontSize: 36, color: "#e3ecf9" }}>
        Clothing for work, sport and every day
      </div>
      <div
        style={{
          marginTop: 48,
          padding: "14px 40px",
          borderRadius: 999,
          background: "#3bc2f2",
          color: "#0b1b33",
          fontSize: 28,
        }}
      >
        Hoodies · Jackets · Tracksuits · Work wear
      </div>
    </div>,
    size,
  );
}
