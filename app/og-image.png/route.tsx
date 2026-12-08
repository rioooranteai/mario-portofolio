import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Social preview card. A route named og-image.png (rather than the
// opengraph-image file convention) so the static export writes a file with a
// .png extension, which GitHub Pages then serves as image/png.
// Built once at build time, so it works with the static export.
export const dynamic = "force-static";

const size = { width: 1200, height: 630 };

export async function GET() {
  // The image renderer can't read woff2, so it uses a TTF copy of the same font.
  const clash = await readFile(join(process.cwd(), "app/fonts/ClashDisplay-Bold.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px 88px",
          background: "#0c0c0c",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, color: "#a0a0a0", letterSpacing: 1 }}>
          AI ENGINEER
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Clash",
              fontSize: 96,
              lineHeight: 1.02,
              letterSpacing: -2,
            }}
          >
            <span>Mario Valerian</span>
            <span>Rante Ta&apos;dung</span>
          </div>
          <div style={{ display: "flex", marginTop: 32, fontSize: 32, color: "#a0a0a0" }}>
            LLM apps, RAG, and agentic systems
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 24, color: "#a0a0a0" }}>
          rioooranteai.github.io/mario-portofolio
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Clash", data: clash, weight: 700, style: "normal" }],
    },
  );
}
