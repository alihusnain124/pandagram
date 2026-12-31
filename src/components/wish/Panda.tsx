import { cn } from "@/lib/utils";
import { HEART } from "./scenes/shared";

export type Mood = "happy" | "love" | "hiding" | "wow" | "sad" | "giggle" | "cry";
export type Prop = "heart" | "balloon" | "letter" | "hat" | "camera" | "star";

const DARK = "#2b2130";
const PINK = "#ff8fa5";

/** A hand-drawn panda sticker. The white outline keeps its dark ears visible on dark scenes. */
export function Panda({
  mood = "happy",
  prop,
  className,
}: {
  mood?: Mood;
  prop?: Prop;
  className?: string;
}) {
  const hiding = mood === "hiding";
  return (
    <svg viewBox="-8 -22 176 192" className={cn("overflow-visible", className)} aria-hidden>
      <g fill="#fff" stroke="#fff" strokeWidth="13" strokeLinejoin="round">
        <Outline />
      </g>

      {prop === "balloon" && (
        <g style={{ animation: "bob 2.8s ease-in-out infinite" }}>
          <path d="M138 112Q162 78 157 36" fill="none" stroke={DARK} strokeWidth="2.5" />
          <path
            d="M157 38C130 30 126-12 157-14 188-12 184 30 157 38Z"
            fill={PINK}
            stroke="#fff"
            strokeWidth="4"
          />
        </g>
      )}

      {/* Ears, body, feet */}
      <circle cx="36" cy="26" r="17" fill={DARK} />
      <circle cx="124" cy="26" r="17" fill={DARK} />
      <ellipse cx="80" cy="134" rx="46" ry="34" fill={DARK} />
      <ellipse cx="80" cy="140" rx="30" ry="25" fill="#fff" />
      <ellipse cx="48" cy="160" rx="18" ry="11" fill={DARK} />
      <ellipse cx="112" cy="160" rx="18" ry="11" fill={DARK} />
      <ellipse cx="48" cy="160" rx="8" ry="5" fill={PINK} />
      <ellipse cx="112" cy="160" rx="8" ry="5" fill={PINK} />

      {/* Head */}
      <ellipse cx="80" cy="66" rx="62" ry="51" fill="#fff" stroke="#eadfe4" strokeWidth="1.5" />
      <ellipse cx="50" cy="65" rx="17" ry="20" fill={DARK} transform="rotate(28 50 65)" />
      <ellipse cx="110" cy="65" rx="17" ry="20" fill={DARK} transform="rotate(-28 110 65)" />
      <ellipse cx="33" cy="90" rx="10" ry="6" fill={PINK} opacity="0.75" />
      <ellipse cx="127" cy="90" rx="10" ry="6" fill={PINK} opacity="0.75" />
      <Eyes mood={mood} />
      <path d="M73 82H87Q88 90 80 91 72 90 73 82Z" fill={DARK} />
      <Mouth mood={mood} />
      {mood === "cry" &&
        [46, 114].map((x, i) => (
          <path
            key={x}
            d={`M${x} 76Q${x - 8} 90 ${x} 92 ${x + 8} 90 ${x} 76Z`}
            fill="#6cc4ff"
            style={{ animation: `tear 1.1s ${i * 0.5}s ease-in infinite` }}
          />
        ))}

      {prop === "hat" && (
        <g>
          <path d="M58 20 82-20 104 18Q80 28 58 20Z" fill={PINK} stroke="#fff" strokeWidth="4" />
          <path d="M66 8 97 5M73-5 90-6" stroke="#fff" strokeWidth="4" />
          <circle cx="82" cy="-19" r="7" fill="#ffd95e" />
        </g>
      )}
      {prop === "heart" && (
        <path
          d={HEART}
          transform="translate(52 104) scale(.56)"
          fill="#e2304f"
          stroke="#fff"
          strokeWidth="6"
        />
      )}
      {prop === "star" && (
        <path
          d="M80 104 87 121 105 122 91 134 96 152 80 142 64 152 69 134 55 122 73 121Z"
          fill="#ffd95e"
          stroke="#fff"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {prop === "letter" && (
        <g stroke={DARK} strokeWidth="2.5" strokeLinejoin="round">
          <rect x="52" y="112" width="56" height="38" rx="4" fill="#fff" />
          <path d="M52 114 80 135 108 114" fill="none" />
          <path d={HEART} transform="translate(70 122) scale(.2)" fill="#e2304f" stroke="none" />
        </g>
      )}
      {prop === "camera" && (
        <g stroke="#fff" strokeWidth="2.5">
          <rect x="50" y="112" width="60" height="38" rx="7" fill="#e2304f" />
          <circle cx="80" cy="131" r="13" fill="#a9d0ff" />
          <rect x="58" y="105" width="16" height="9" rx="2" fill="#e2304f" />
        </g>
      )}

      {/* Arms, over whatever it is holding */}
      <g fill={DARK} className="transition-transform duration-500">
        {hiding ? (
          <>
            <path d="M34 128Q14 92 44 58 60 54 64 68 58 96 58 122Z" />
            <path d="M126 128Q146 92 116 58 100 54 96 68 102 96 102 122Z" />
          </>
        ) : (
          <>
            <ellipse cx="46" cy="126" rx="12" ry="19" transform="rotate(-42 46 126)" />
            <ellipse
              cx={prop === "balloon" ? 130 : 114}
              cy={prop === "balloon" ? 118 : 126}
              rx="12"
              ry="19"
              transform={prop === "balloon" ? "rotate(40 130 118)" : "rotate(42 114 126)"}
            />
          </>
        )}
      </g>
    </svg>
  );
}

function Outline() {
  return (
    <>
      <circle cx="36" cy="26" r="17" />
      <circle cx="124" cy="26" r="17" />
      <ellipse cx="80" cy="66" rx="62" ry="51" />
      <ellipse cx="80" cy="134" rx="46" ry="34" />
      <ellipse cx="48" cy="160" rx="18" ry="10" />
      <ellipse cx="112" cy="160" rx="18" ry="10" />
    </>
  );
}

function Eyes({ mood }: { mood: Mood }) {
  if (mood === "love") {
    return (
      <g
        fill={PINK}
        style={{ animation: "seal-beat 900ms ease-in-out infinite", transformOrigin: "80px 64px" }}
      >
        <path d={HEART} transform="translate(37 50) scale(.29)" />
        <path d={HEART} transform="translate(94 50) scale(.29)" />
      </g>
    );
  }
  if (mood === "giggle") {
    return (
      <path
        d="M43 68Q52 55 60 68M100 68Q108 55 117 68"
        fill="none"
        stroke="#fff"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    );
  }
  const size = mood === "wow" ? 10 : 8;
  return (
    <g
      style={{
        animation: "blink 4s linear infinite",
        transformBox: "fill-box",
        transformOrigin: "center",
      }}
    >
      {[53, 107].map((x) => (
        <g key={x}>
          <circle cx={x} cy="64" r={size} fill="#fff" />
          <circle cx={x} cy="65" r={size - 2.5} fill={DARK} />
          <circle cx={x + 2.5} cy="62" r="2.3" fill="#fff" />
        </g>
      ))}
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === "wow") return <ellipse cx="80" cy="101" rx="5" ry="6.5" fill="#b3133a" />;
  if (mood === "love" || mood === "giggle")
    return <path d="M68 95Q80 99 92 95 91 110 80 110 69 110 68 95Z" fill="#b3133a" />;
  return (
    <path
      d={
        mood === "sad" || mood === "cry"
          ? "M70 104Q80 94 90 104"
          : "M68 95Q74 103 80 95 86 103 92 95"
      }
      fill="none"
      stroke={DARK}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  );
}
