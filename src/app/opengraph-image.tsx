import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

// The link preview on LinkedIn, WhatsApp, X and Slack: the hero in miniature, drawn at build
// time from site.ts, so it changes with the content. Satori draws it, and it can't read WOFF2
// or variable fonts, so the fonts come as TTF from geist and as static WOFF from
// @fontsource/fraunces (the site itself uses the variable Fraunces).

export const alt = `${site.name.first} ${site.name.last}, ${site.job.title} at ${site.job.company}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (path: string) => readFile(join(process.cwd(), "node_modules", path));

// The dark theme's values from globals.css. The lines are a little stronger than on the
// page, so they survive a preview shrunk to a third of this size.
const color = {
  pg: "#12110f",
  ink: "#f1ebe0",
  tx: "#e6dfd3",
  mu: "#a59d90",
  act: "#ff6b4f",
  line: "rgba(237, 231, 220, 0.07)",
  cross: "rgba(241, 235, 224, 0.28)",
  glow: "rgba(255, 107, 79, 0.13)",
};

// Column lines every sixth of the width, as in the hero.
const COLUMNS = [200, 400, 600, 800, 1000];
// Drafting crosses as [x, y]: along the top, and down the outer columns, clear of the text.
// The last one is lit in the accent, like the ones near the pointer in the hero.
const CROSSES = [
  [200, 64],
  [400, 64],
  [600, 64],
  [800, 64],
  [200, 315],
  [1000, 315],
  [200, 566],
  [1000, 566],
];
const LIT = [1000, 64];
const ARM = 14;

function Cross({ x, y, stroke }: { x: number; y: number; stroke: string }) {
  return (
    <div style={{ position: "absolute", left: x - ARM / 2, top: y - ARM / 2, width: ARM, height: ARM, display: "flex" }}>
      <div style={{ position: "absolute", left: 0, top: ARM / 2, width: ARM, height: 1, background: stroke }} />
      <div style={{ position: "absolute", left: ARM / 2, top: 0, width: 1, height: ARM, background: stroke }} />
    </div>
  );
}

const note = {
  position: "absolute",
  bottom: 28,
  fontFamily: "Geist Mono",
  fontSize: 13,
  letterSpacing: 1.8,
  textTransform: "uppercase",
  color: color.mu,
} as const;

export default async function OgImage() {
  const [regular, semibold, mono, serif] = await Promise.all([
    font("geist/dist/fonts/geist-sans/Geist-Regular.ttf"),
    font("geist/dist/fonts/geist-sans/Geist-SemiBold.ttf"),
    font("geist/dist/fonts/geist-mono/GeistMono-Medium.ttf"),
    font("@fontsource/fraunces/files/fraunces-latin-300-italic.woff"),
  ]);

  return new ImageResponse(
    (
      <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", background: color.pg, fontFamily: "Geist" }}>
        {/* The warm glows behind the name, where the hero has them */}
        <div style={{ position: "absolute", inset: 0, display: "flex", backgroundImage: `radial-gradient(circle at 30% 64%, ${color.glow}, transparent 42%)` }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", backgroundImage: `radial-gradient(circle at 80% 18%, ${color.glow}, transparent 34%)` }} />

        {COLUMNS.map((x) => (
          <div key={x} style={{ position: "absolute", left: x, top: 0, width: 1, height: "100%", background: color.line }} />
        ))}
        {CROSSES.map(([x, y]) => (
          <Cross key={`${x}-${y}`} x={x} y={y} stroke={color.cross} />
        ))}
        <Cross x={LIT[0]} y={LIT[1]} stroke={color.act} />

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", height: "100%" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", color: color.ink }}>
            <div style={{ fontSize: 156, fontWeight: 600, letterSpacing: -8.5, lineHeight: 0.92 }}>{site.name.first}</div>
            <div
              style={{ paddingLeft: 74, fontFamily: "Fraunces", fontStyle: "italic", fontWeight: 300, fontSize: 126, letterSpacing: -2.5, lineHeight: 1.05 }}
            >
              {site.name.last}
            </div>
          </div>
          <div style={{ marginTop: 34, maxWidth: 720, fontSize: 28, lineHeight: 1.4, color: color.tx, textAlign: "center" }}>{site.hero.tagline}</div>
          <div
            style={{ marginTop: 22, fontFamily: "Geist Mono", fontSize: 17, letterSpacing: 2.4, textTransform: "uppercase", color: color.act }}
          >
            {site.hero.roles}
          </div>
        </div>

        {/* Drafting notes in the bottom corners, as in the hero */}
        <div style={{ ...note, left: 48 }}>{new URL(site.url).host}</div>
        <div style={{ ...note, right: 48 }}>{`${site.job.title} · ${site.job.company}`}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 500, style: "normal" },
        { name: "Fraunces", data: serif, weight: 300, style: "italic" },
      ],
    },
  );
}
