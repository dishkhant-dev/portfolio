/** Where everything is on the board. x goes right, z comes towards the visitor. */
export type Stop = {
  /** The middle of what the camera looks at. */
  at: [number, number, number];
  /** How much of the world must fit on the screen around it. */
  width: number;
  height: number;
  /** Where the camera stands: around it, and above it. */
  yaw: number;
  pitch: number;
};

export type Point = [number, number];

export const CARDS_IN_ROW = 4;
const ROW = 36;

/** Project cards stand in rows. The camera goes along one row and comes back along the next. */
export function cardPlace(index: number): Point {
  const row = Math.floor(index / CARDS_IN_ROW);
  const column = index % CARDS_IN_ROW;
  return [38 - (row % 2 ? CARDS_IN_ROW - 1 - column : column) * 27, 34 + row * ROW];
}

export const MEMORY: Point = [33, -8];
export const SMALL: Point = [-47, 8];
export const POWER: Point = [-34, -17];
export const ROM: Point = [-13, -32];
export const PORT: Point = [14, -43];

export function plan(projects: number) {
  const rows = Math.max(1, Math.ceil(projects / CARDS_IN_ROW));
  const board = { left: -62, right: 58, back: -46, front: 26 + rows * ROW };
  const stops: Record<string, Stop> = {
    top: { at: [0, 0.6, 0], width: 31, height: 17.5, yaw: -0.2, pitch: 0.92 },
    about: { at: [0, 2, -0.6], width: 25, height: 17, yaw: 0.42, pitch: 0.82 },
    skills: { at: [MEMORY[0], 7.4, MEMORY[1]], width: 25, height: 17, yaw: 0.36, pitch: 0.3 },
    smaller: { at: [SMALL[0], 0.6, SMALL[1]], width: 19, height: 14, yaw: 0.36, pitch: 0.86 },
    experience: { at: [POWER[0], 4.4, POWER[1]], width: 19, height: 13, yaw: 0.42, pitch: 0.4 },
    education: { at: [ROM[0], 1, ROM[1]], width: 13, height: 10, yaw: -0.5, pitch: 0.72 },
    contact: { at: [PORT[0], 2.6, PORT[1] - 1], width: 16, height: 11, yaw: 2.6, pitch: 0.34 },
    end: {
      at: [-2, 0, (board.front + board.back) / 2],
      width: 134,
      height: 92,
      yaw: Math.PI * 2 - 0.24,
      pitch: 0.86,
    },
  };
  const card = (index: number): Stop => {
    const [x, z] = cardPlace(index);
    return {
      at: [x, 7.2, z],
      width: 20.5,
      height: 14.5,
      yaw: index % 2 ? 0.36 : -0.36,
      pitch: 0.13,
    };
  };

  /** The gold line that the visitor follows through the whole board. */
  const row = Array.from({ length: rows }, (_, i): Point[] => {
    const z = 34 + i * ROW + 6;
    return i % 2
      ? [
          [-51, z],
          [50, z],
        ]
      : [
          [50, z],
          [-51, z],
        ];
  }).flat();
  const last = row.at(-1) as Point;
  const route: Point[] = [
    [4, 8],
    [4, 11],
    [8, 13],
    [15, 13],
    [22, 6],
    [44, 6],
    [54, 16],
    [54, row[0] ? row[0][1] - 4 : 36],
    ...row,
    ...(last[0] > 0
      ? ([
          [57, last[1] - 5],
          [57, 20],
          [-54, 20],
        ] as Point[])
      : []),
    [-57, last[0] > 0 ? 17 : last[1] - 6],
    [-57, -3],
    [-52, -8],
    [-24, -8],
    [-19, -13],
    [-19, -22],
    [-15, -26],
    [2, -26],
    [14, -36],
    [14, -41],
  ];
  return { board, stops, card, route };
}

/** Points along the route that are closest to each stop, as distances from the start. */
export function distances(route: Point[], targets: Point[]) {
  let reached = 0;
  return targets.map((target) => {
    let walked = 0;
    let best = { gap: Number.POSITIVE_INFINITY, at: reached };
    route.slice(1).forEach((end, i) => {
      const start = route[i] as Point;
      const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
      for (let step = 0; step <= length; step += 0.5) {
        const x = start[0] + ((end[0] - start[0]) * step) / length;
        const z = start[1] + ((end[1] - start[1]) * step) / length;
        const gap = Math.hypot(x - target[0], z - target[1]);
        if (walked + step >= reached && gap < best.gap - 0.01) best = { gap, at: walked + step };
      }
      walked += length;
    });
    reached = best.at;
    return reached;
  });
}

/** Always the same "random" numbers, so the board looks the same on every visit. */
export function dice(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
