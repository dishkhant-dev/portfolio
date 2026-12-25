import type { Project } from "@/content/projects";

const BARS = [
  3, 5, 9, 6, 11, 15, 10, 17, 22, 16, 25, 19, 13, 21, 27, 18, 12, 20, 14, 8, 16, 11, 6, 9, 4,
];
const DAYS = [0, 1, 0, 2, 1, 0, 0, 1, 3, 1, 0, 1, 0, 0, 2, 0, 1, 1, 0, 0, 0];
const CANDLES = [
  [70, 22],
  [62, 18],
  [66, 14],
  [50, 24],
  [42, 16],
  [48, 20],
  [36, 20],
  [26, 18],
  [32, 14],
  [18, 22],
] as const;
const PIECES = [
  [1, 0],
  [4, 1],
  [2, 2],
  [5, 2],
  [3, 3],
] as const;

/** A small drawing of what each project is about. They are decoration, so screen readers skip them. */
export function ProjectArt({ art }: { art: Project["art"] }) {
  return (
    <svg className="art" viewBox="0 0 320 140" aria-hidden="true">
      {art === "chess" && (
        <>
          {Array.from({ length: 32 }, (_, i) => i).map((i) => (
            <rect
              key={i}
              className={(i + Math.floor(i / 8)) % 2 ? "dim" : "mid"}
              x={48 + (i % 8) * 28}
              y={14 + Math.floor(i / 8) * 28}
              width="28"
              height="28"
            />
          ))}
          {PIECES.map(([x, y], i) => (
            <circle
              key={x}
              className={i % 2 ? "ink" : "hot"}
              cx={62 + x * 28}
              cy={28 + y * 28}
              r="8"
            />
          ))}
          <path className="hot-line" d="M90 28L118 84L174 84" />
          <rect className="dim" x="26" y="14" width="10" height="112" />
          <rect className="ink" x="26" y="58" width="10" height="68" />
        </>
      )}
      {art === "sound" &&
        BARS.map((height, i) => (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: the bars never change
            key={i}
            className={i < 11 ? "hot" : "mid"}
            x={24 + i * 11}
            y={70 - height * 2}
            width="6"
            height={height * 4}
          />
        ))}
      {art === "calendar" &&
        DAYS.map((events, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the days never change
          <g key={i}>
            <rect
              className="dim"
              x={34 + (i % 7) * 37}
              y={16 + Math.floor(i / 7) * 38}
              width="31"
              height="32"
            />
            {Array.from({ length: events }, (_, e) => e).map((e) => (
              <rect
                key={e}
                className={events === 3 ? "hot" : "mid-ink"}
                x={39 + (i % 7) * 37}
                y={21 + Math.floor(i / 7) * 38 + e * 8}
                width="21"
                height="5"
              />
            ))}
          </g>
        ))}
      {art === "candles" && (
        <>
          <path className="mid-line" d="M20 112H300M20 70H300M20 28H300" />
          {CANDLES.map(([y, height], i) => (
            <g key={y} className={i % 3 === 2 ? "ink" : "hot"}>
              <rect x={38 + i * 26} y={y + 14} width="12" height={height} />
              <rect x={43 + i * 26} y={y + 4} width="2" height={height + 20} />
            </g>
          ))}
        </>
      )}
      {art === "shop" &&
        [0, 1, 2].map((i) => (
          <g key={i}>
            <rect className="dim" x={28 + i * 92} y="16" width="80" height="76" />
            <path
              className={i === 1 ? "hot" : "mid-ink"}
              d={`M${54 + i * 92} 34l-14 10 6 10 6-3v28h32v-28l6 3 6-10-14-10c-4 6-24 6-28 0z`}
            />
            <rect className="mid" x={28 + i * 92} y="102" width="58" height="6" />
            <rect className="mid" x={28 + i * 92} y="114" width="34" height="6" />
          </g>
        ))}
      {!art &&
        [0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            className={i ? "mid" : "hot"}
            x="40"
            y={24 + i * 26}
            width={220 - i * 38}
            height="12"
          />
        ))}
    </svg>
  );
}
