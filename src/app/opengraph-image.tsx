import { ImageResponse } from "next/og";
import path from "path";
import { readFile } from "fs/promises";

export const runtime = "nodejs";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logoPath = path.join(process.cwd(), "public", "brand", "logo.png");
  const bytes = await readFile(logoPath);
  const base64 = Buffer.from(bytes).toString("base64");
  const logoData = `data:image/png;base64,${base64}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "64px",
          background: "#0B1220",
          color: "white",
          fontFamily: "ui-sans-serif, system-ui",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 56, fontWeight: 800 }}>Hidonor</div>
          <div style={{ fontSize: 28, opacity: 0.9, maxWidth: 660 }}>
            Turn donor requirements into a proposal, compliance checklist, and fix plan.
          </div>
          <div style={{ fontSize: 18, opacity: 0.8 }}>
            Public institutional donor info only • No scraping
          </div>
        </div>
        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: 48,
            background: "rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img src={logoData} width={180} height={180} />
        </div>
      </div>
    ),
    size
  );
}
