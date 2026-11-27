import { ImageResponse } from "next/og";

// Gambar yang muncul saat link website dibagikan di WhatsApp, Instagram, dll.
export const alt = "UndanganCepat — Undangan digital yang berkesan, dibuat dengan cepat";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadFont(family: string, weight: number, italic = false) {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}:ital,wght@${italic ? 1 : 0},${weight}`, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1)" }, // meminta format TTF
      })
    ).text();
    const url = css.match(/src: url\((.+?)\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [serif, serifItalic] = await Promise.all([loadFont("Playfair+Display", 500), loadFont("Playfair+Display", 500, true)]);
  const fonts = [
    ...(serif ? [{ name: "Playfair", data: serif, weight: 500 as const, style: "normal" as const }] : []),
    ...(serifItalic ? [{ name: "Playfair", data: serifItalic, weight: 500 as const, style: "italic" as const }] : []),
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #faf6f0 0%, #f0e2cf 100%)",
          color: "#231c17",
          fontFamily: "Playfair",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="76" height="76" viewBox="0 0 512 512">
            <rect width="512" height="512" rx="116" fill="#9a6b3f" />
            <g stroke="#f3e2c7" strokeWidth="24" strokeLinecap="round" opacity=".75">
              <line x1="96" y1="214" x2="146" y2="214" />
              <line x1="68" y1="262" x2="146" y2="262" />
              <line x1="106" y1="310" x2="146" y2="310" />
            </g>
            <rect x="178" y="166" width="262" height="190" rx="30" fill="#fff" />
            <path d="M196 190 L309 274 L422 190" fill="none" stroke="#9a6b3f" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>
            Undangan<span style={{ color: "#9a6b3f", fontStyle: "italic" }}>Cepat</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, lineHeight: 1.05, letterSpacing: -2 }}>Undangan yang berkesan,</div>
          <div style={{ fontSize: 84, lineHeight: 1.05, letterSpacing: -2, color: "#9a6b3f", fontStyle: "italic" }}>
            dibuat dengan cepat.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, fontFamily: "sans-serif", color: "#57534e" }}>
          {["Pernikahan", "Ulang Tahun", "Meet Keluarga", "Meet Bisnis"].map((t) => (
            <div key={t} style={{ display: "flex", whiteSpace: "nowrap", padding: "12px 22px", borderRadius: 999, background: "#ffffff", border: "2px solid #e8d5bd" }}>
              {t}
            </div>
          ))}
          <div style={{ display: "flex", whiteSpace: "nowrap", marginLeft: "auto", padding: "12px 24px", borderRadius: 999, background: "#9a6b3f", color: "#fff" }}>
            Mulai Rp15.000
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
