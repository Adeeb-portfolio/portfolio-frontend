import { ImageResponse } from "next/og";

export const alt = "Mohammad Adeeb — Full Stack Developer | Data Science & AI/ML Enthusiast";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0F1E36",
          color: "#FAF8F4",
          padding: "72px",
          border: "12px solid #D4AF37",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 22,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#D4AF37",
            }}
          >
            MA · PORTFOLIO ARCHIVE
          </span>
          <span
            style={{
              fontSize: 18,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#C8B89A",
            }}
          >
            NANDED, INDIA
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: 74,
              fontWeight: 700,
              lineHeight: 1.05,
              color: "#FAF8F4",
            }}
          >
            Mohammad Adeeb
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 500,
              color: "#E8D5A7",
            }}
          >
            Full Stack Developer | Data Science & AI/ML Enthusiast
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(212, 175, 55, 0.35)",
            paddingTop: "24px",
            fontSize: 20,
            color: "#CBD5E1",
          }}
        >
          <span>Next.js · TypeScript · MERN Stack · Applied AI/ML</span>
          <span style={{ color: "#D4AF37" }}>mohammadadeeb.dev</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
