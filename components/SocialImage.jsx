import { ImageResponse } from "next/og";

export const socialSize = { width: 1200, height: 630 };

export default function SocialImage({ label, title, description }) {
  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", display: "flex", flexDirection: "column",
      justifyContent: "center", padding: "76px 88px", background: "#F7F6F2", color: "#20201E",
    }}>
      <div style={{ display: "flex", fontSize: 23, color: "#566C50", borderBottom: "1px solid #DDDDD6", paddingBottom: 22 }}>{label}</div>
      <div style={{ display: "flex", marginTop: 40, fontSize: title.length > 23 ? 76 : 105, letterSpacing: -5, lineHeight: 1.03, fontWeight: 700 }}>{title}</div>
      <div style={{ display: "flex", marginTop: 27, fontSize: 32, maxWidth: 900, color: "#676760" }}>{description}</div>
    </div>,
    socialSize
  );
}
