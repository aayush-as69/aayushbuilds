import { ImageResponse } from "next/og";

export const alt = "AayushBuilds — Aayush Singh, Full-Stack & AI Systems Engineer";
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
          justifyContent: "center",
          padding: "88px",
          backgroundColor: "#090B0A",
          backgroundImage:
            "linear-gradient(rgba(37,46,41,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(37,46,41,0.5) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            color: "#39D98A",
            fontSize: 26,
            letterSpacing: 8,
          }}
        >
          A/&gt; AAYUSHBUILDS
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 28,
            color: "#F2F5F2",
            fontSize: 74,
            lineHeight: 1.1,
            maxWidth: 980,
          }}
        >
          I build AI tools that show their evidence.
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 28,
            color: "#9BA59F",
            fontSize: 28,
          }}
        >
          Full-stack engineering, deterministic verification, and human approval boundaries.
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 36,
            height: 2,
            width: 340,
            backgroundColor: "#252E29",
          }}
        />
        <div
          style={{
            display: "flex",
            marginTop: 24,
            color: "#7CC9A0",
            fontSize: 24,
            gap: 36,
          }}
        >
          <div style={{ display: "flex" }}>github.com/aayush-as69</div>
          <div style={{ display: "flex" }}>linkedin.com/in/ays669</div>
        </div>
      </div>
    ),
    size
  );
}
