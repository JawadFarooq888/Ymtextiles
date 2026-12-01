import { getSettings } from "@/lib/settings";
import { getSiteContent } from "@/features/content/get-site-content";
import { ImageResponse } from "next/og";

// Default image when the site or a page without its own photo is shared (WhatsApp, Facebook...).
export const alt = "Shop preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [settings, content] = await Promise.all([getSettings(), getSiteContent()]);
  const { shareLine, shareTags } = content.messages;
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
      <div style={{ fontSize: 96, letterSpacing: 24 }}>{settings.storeName.toUpperCase()}</div>
      <div style={{ marginTop: 24, fontSize: 36, color: "#e3ecf9" }}>{shareLine}</div>
      {shareTags ? (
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
          {shareTags}
        </div>
      ) : null}
    </div>,
    size,
  );
}
