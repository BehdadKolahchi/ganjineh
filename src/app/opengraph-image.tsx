import { ImageResponse } from "next/og";

export const alt = "گنجینه، کتابخانهٔ شعر پارسی";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadVazirmatn(): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      "https://fonts.googleapis.com/css2?family=Vazirmatn:wght@500&display=swap",
      {
        headers: {
          // Request TTF rather than woff2 so Satori can parse it directly.
          "User-Agent": "Mozilla/5.0 (compatible; MSIE 9.0; Windows NT 6.1)",
        },
        next: { revalidate: 60 * 60 * 24 * 30 },
      },
    ).then((r) => (r.ok ? r.text() : ""));
    const match = css.match(/src:\s*url\(([^)]+\.(?:ttf|otf|woff))\)/i);
    if (!match) return null;
    const fontRes = await fetch(match[1], {
      next: { revalidate: 60 * 60 * 24 * 30 },
    });
    return fontRes.ok ? fontRes.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const fontData = await loadVazirmatn();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #1a1a2e 0%, #12121f 100%)",
          color: "#f2e8d5",
          fontFamily: fontData ? "Vazirmatn" : "sans-serif",
          position: "relative",
        }}
      >
        {/* Outer thin gold frame */}
        <div
          style={{
            position: "absolute",
            top: 34,
            right: 34,
            bottom: 34,
            left: 34,
            border: "1px solid rgba(201, 162, 39, 0.35)",
            borderRadius: 12,
            display: "flex",
          }}
        />
        {/* Corner flourishes */}
        <div
          style={{
            position: "absolute",
            top: 48,
            right: 48,
            width: 28,
            height: 28,
            borderTop: "2px solid #c9a227",
            borderRight: "2px solid #c9a227",
            borderTopRightRadius: 8,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 48,
            left: 48,
            width: 28,
            height: 28,
            borderBottom: "2px solid #c9a227",
            borderLeft: "2px solid #c9a227",
            borderBottomLeftRadius: 8,
            display: "flex",
          }}
        />

        {/* Verse-shaped emblem */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 10,
            marginBottom: 36,
          }}
        >
          <div
            style={{
              width: 96,
              height: 22,
              borderRadius: 6,
              border: "3px solid #c9a227",
              display: "flex",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 64,
                height: 22,
                borderRadius: 6,
                border: "3px solid #c9a227",
                display: "flex",
              }}
            />
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                background: "#c9a227",
                display: "flex",
              }}
            />
          </div>
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: fontData ? 84 : 72,
            fontWeight: 500,
            color: "#f2e8d5",
            display: "flex",
          }}
        >
          {fontData ? "گنجینه" : "Ganjineh"}
        </div>

        {/* Thin gold divider */}
        <div
          style={{
            width: 220,
            height: 1,
            marginTop: 22,
            marginBottom: 22,
            background:
              "linear-gradient(to left, transparent, #c9a227, transparent)",
            display: "flex",
          }}
        />

        {/* Subtitle */}
        <div
          style={{
            fontSize: 28,
            color: "#b2a78c",
            display: "flex",
          }}
        >
          {fontData
            ? "کتابخانهٔ آرامِ شعر پارسی"
            : "A quiet reading room for Persian poetry"}
        </div>
      </div>
    ),
    {
      ...size,
      ...(fontData
        ? { fonts: [{ name: "Vazirmatn", data: fontData, style: "normal", weight: 500 }] }
        : {}),
    },
  );
}
