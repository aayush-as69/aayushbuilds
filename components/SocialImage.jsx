import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { numeral } from "@/data/cards";
import { projects } from "@/data/projects";

export const socialSize = { width: 1200, height: 630 };

// next/og can't read the site's WebP artwork or WOFF2 fonts, so assets/ holds JPEG and TTF copies.
const asset = (...file) => readFile(path.join(process.cwd(), "assets", ...file));

async function drawCard({ slug, width, centre, tilt }) {
  const index = projects.findIndex((project) => project.slug === slug);
  const artwork = await asset("cards", `${slug}.jpg`);
  const height = width * 1.4;
  return (
    <div key={slug} style={{
      position: "absolute", top: (socialSize.height - height) / 2, left: centre - width / 2, width, height, display: "flex",
      transform: `rotate(${tilt}deg)`, transformOrigin: "50% 95%",
      background: "#0e2f26", border: "4px solid #c8a667", borderRadius: 18, boxShadow: "0 14px 34px rgba(0, 0, 0, .5)",
    }}>
      <div style={{
        position: "absolute", top: 10, right: 10, bottom: 10, left: 10, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "space-between", padding: `${width * 0.04}px ${width * 0.035}px ${width * 0.03}px`,
        border: "2px solid #b49154", borderRadius: 10, color: "#f3dbab", fontFamily: "Roman",
      }}>
        <div style={{ fontSize: width * 0.1, letterSpacing: 3, color: "#e4c381" }}>{numeral(index + 1)}</div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${artwork.toString("base64")}`} width={width * 0.84} height={width * 0.84} alt="" />
        <div style={{
          display: "flex", justifyContent: "center", width: "100%", paddingTop: width * 0.025, borderTop: "2px solid #ad8b50",
          fontSize: width * 0.125, lineHeight: 1.05, textAlign: "center",
        }}>{projects[index].name}</div>
      </div>
    </div>
  );
}

const line = { display: "flex", color: "#f3dbab", textWrap: "balance" };

// The deck from the homepage beside a line of text. `cards` are project slugs, front card first.
export default async function SocialImage({ cards, question, tagline, introduce = false }) {
  const [sans, roman, italic] = await Promise.all(["instrument-sans-640", "collection-roman", "collection-italic"].map((name) => asset("fonts", `${name}.ttf`)));
  const places = cards.length > 1
    ? [{ width: 312, centre: 898, tilt: 0 }, { width: 312, centre: 956, tilt: 8 }, { width: 312, centre: 840, tilt: -8 }]
    : [{ width: 370, centre: 954, tilt: 3 }];
  const fan = await Promise.all(cards.map((slug, index) => drawCard({ slug, ...places[index] })));

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#0b1f19", color: "#eee5cf", fontFamily: "Sans" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: introduce ? "center" : "space-between", width: 712, padding: "64px 0 68px 72px" }}>
        {introduce && <div style={{ display: "flex", width: 480, marginBottom: 40, fontSize: 136, lineHeight: 0.92, letterSpacing: -10 }}>Aayush Singh.</div>}
        {question && <div style={{ ...line, fontFamily: "Italic", fontSize: introduce ? 58 : 108, lineHeight: 1 }}>{question}</div>}
        {tagline && <div style={{ ...line, fontFamily: "Roman", fontSize: 78, lineHeight: 1.04 }}>{tagline}</div>}
        {!introduce && <div style={{ display: "flex", fontSize: 44, lineHeight: 1, letterSpacing: -2 }}>Aayush Singh</div>}
      </div>
      {fan.reverse()}
    </div>,
    {
      ...socialSize,
      fonts: [
        { name: "Sans", data: sans },
        { name: "Roman", data: roman },
        { name: "Italic", data: italic },
      ],
    }
  );
}
