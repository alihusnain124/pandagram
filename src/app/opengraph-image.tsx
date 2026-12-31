import { ImageResponse } from "next/og";
import { ART, rays } from "@/features/wishes/art";
import { THEME } from "@/features/wishes/themes";

export const alt = "A firework over the words: Open your wish";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const t = THEME.garnet;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: t.sky,
        color: t.ink,
        fontSize: 76,
      }}
    >
      <svg width={700} height={420} viewBox={`0 0 ${ART.width} ${ART.height}`}>
        {rays("love").map((r, i) => (
          <g key={i}>
            <line
              x1={r.x1}
              y1={r.y1}
              x2={r.x2}
              y2={r.y2}
              stroke={r.accent ? t.accent : t.spark}
              strokeWidth={2}
            />
            <circle cx={r.x2} cy={r.y2} r={r.r} fill={r.accent ? t.accent : t.spark} />
          </g>
        ))}
      </svg>
      <div style={{ display: "flex" }}>Open your wish</div>
    </div>,
    size,
  );
}
