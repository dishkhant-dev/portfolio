import type { ModelName } from "@/content/projects";
import { type Block, dice, Kit, lathe, type Model, puff } from "./kit";
import { signals } from "./signals";

const WHITE = "#f4f6ff";
const BLUE = "#3f6dff";
const CORAL = "#ff5c3c";
const YELLOW = "#ffc53a";
const GREEN = "#2fd394";
const SLATE = "#5b678c";
const INK = "#232c4a";

const CODE = [BLUE, WHITE, CORAL, YELLOW, GREEN, SLATE];
const range = (count: number) => Array.from({ length: count }, (_, i) => i);
const wave = (value: number) => Math.sin(value) * 0.5 + 0.5;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Where everything starts: lines of code hanging in the air. */
export function code(): Model {
  const kit = new Kit();
  const roll = dice(7);
  for (const line of range(24)) {
    let x = -44 + Math.floor(roll() * 5) * 4;
    while (x < 44) {
      const width = 1 + roll() * 6;
      const color = CODE[Math.floor(roll() * CODE.length)] ?? WHITE;
      if (roll() > 0.25) {
        kit.add(x + width / 2, 24 - line * 2, (roll() - 0.5) * 26, color, {
          sx: width,
          sy: 0.8,
          sz: 0.4,
        });
      }
      x += width + 1;
    }
  }
  return { blocks: kit.blocks, ground: "#0b1022", light: BLUE, yaw: 0, pitch: 0 };
}

/** The name, cut out of the same typeface as the headings. */
export function letters(lines: string[], font: string): Model {
  const kit = new Kit();
  const rows = 17;
  const fine = 6;
  const cols = 170;
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (pen) {
    canvas.width = cols * fine;
    canvas.height = (rows + 8) * fine;
    // Capitals are about 70% as tall as the size of the type.
    pen.font = font.replace("SIZE", `${(rows * fine) / 0.7}px`);
    const wide = Math.max(...lines.map((line) => pen.measureText(line).width)) / fine;
    lines.forEach((line, index) => {
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.fillText(line, 0, (rows + 3) * fine);
      const pixels = pen.getImageData(0, 0, canvas.width, canvas.height).data;
      const on = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= cols || y >= rows + 8) return false;
        let sum = 0;
        for (let a = 0; a < fine; a += 2) {
          for (let b = 0; b < fine; b += 2) {
            sum += pixels[((y * fine + b) * canvas.width + x * fine + a) * 4 + 3] ?? 0;
          }
        }
        return sum / 9 > 128;
      };
      const base = (lines.length - 1 - index) * (rows + 3);
      for (let y = 0; y < rows + 8; y++) {
        for (let x = 0; x < cols; x++) {
          if (!on(x, y)) continue;
          const px = x - wide / 2;
          const py = base + rows + 2 - y;
          kit.add(px, py, 2, WHITE, { tag: 1 });
          const rim = !on(x + 1, y) || !on(x - 1, y) || !on(x, y + 1) || !on(x, y - 1);
          if (rim) {
            kit.add(px, py, 1, BLUE);
            kit.add(px, py, 0, BLUE);
            kit.add(px, py, -1, BLUE);
            kit.add(px, py, -2, CORAL);
          }
        }
      }
    });
  }
  return {
    blocks: kit.blocks,
    ground: "#0b1022",
    light: BLUE,
    yaw: 0.34,
    pitch: 0.16,
    // A slow swell rolls through the letters.
    live: (b, s, o) => {
      o.z += Math.sin(b.x * 0.13 + b.y * 0.09 - s * 1.3) * 0.8;
    },
  };
}

/** Puts a block on a panel that leans back, such as a laptop screen. */
function onPanel(u: number, v: number, out: number, lean: number, y: number, z: number) {
  return {
    x: u,
    y: y + v * Math.cos(lean) + out * Math.sin(lean),
    z: z - v * Math.sin(lean) + out * Math.cos(lean),
    rx: -lean,
  };
}

const TYPING = 0.13;
export function laptop(): Model {
  const kit = new Kit();
  const roll = dice(21);
  const lean = 0.28;
  for (const x of range(15)) {
    for (const z of range(10)) {
      kit.add(x * 2 - 14, 0, z * 2 - 8, "#8d99c4", { sx: 1.96, sy: 1, sz: 1.96 });
    }
    for (const v of range(10)) {
      const p = onPanel(x * 2 - 14, v * 2 + 1.6, 0, lean, 0.4, -9.4);
      kit.add(p.x, p.y, p.z, "#1a2342", { sx: 1.98, sy: 1.98, sz: 0.7, rx: p.rx });
    }
  }
  for (const row of range(5)) {
    for (const x of range(16)) {
      const accent = row === 0 && x === 15 ? CORAL : row === 4 && x > 4 && x < 11 ? BLUE : INK;
      kit.add(x * 1.7 - 12.75, 0.85, row * 1.7 - 6.6, accent, { sx: 1.5, sy: 0.6, sz: 1.5 });
    }
  }
  kit.add(0, 0.6, 7.2, "#a9b4da", { sx: 8, sy: 0.2, sz: 4.4 });
  let order = 1;
  for (const line of range(8)) {
    let x = -12.6 + (line === 0 || line === 7 ? 0 : line === 3 || line === 4 ? 3.6 : 1.8);
    const end = [2, 9, 6, 10, 4, 8, 7, -10][line] ?? 0;
    while (x < end) {
      const width = 1.4 + roll() * 3.2;
      const p = onPanel(x + width / 2, 18 - line * 2.05, 0.6, lean, 0.4, -9.4);
      const color = CODE[Math.floor(roll() * 5)] ?? WHITE;
      kit.add(p.x, p.y, p.z, color, { sx: width, sy: 1, sz: 0.4, rx: p.rx, tag: order++ });
      x += width + 0.7;
    }
  }
  const total = order;
  return {
    blocks: kit.blocks,
    ground: "#101a3a",
    light: CORAL,
    yaw: -0.5,
    pitch: 0.36,
    // The code types itself, waits, and starts again.
    live: (b, s, o) => {
      if (!b.tag) return;
      const now = (s / TYPING) % (total + 45);
      const shown = clamp(now - b.tag);
      o.sx = b.sx * shown;
      o.x = b.x - (b.sx * (1 - shown)) / 2;
      if (shown === 0) o.sy = o.sz = 0;
    },
  };
}

/** One tower for each skill. Its height is the level. */
export function city(levels: number[][]): Model {
  const kit = new Kit();
  const colors = [BLUE, GREEN, YELLOW];
  let tag = 1;
  levels.forEach((row, group) => {
    const z = (group - 1) * 6.4;
    kit.add(0, -0.4, z, "#164257", { sx: 31, sy: 0.5, sz: 5 });
    row.forEach((level, column) => {
      const height = (level / 100) * 14;
      const x = (column - (row.length - 1) / 2) * 5;
      for (let y = 0; y < height; y++) {
        const part = Math.min(1, height - y);
        for (const a of [-0.8, 0.8]) {
          for (const b of [-0.8, 0.8]) {
            const color = height - y <= 2 ? WHITE : (colors[group] ?? BLUE);
            kit.add(x + a, y + part / 2, z + b, color, {
              sx: 1.52,
              sy: part * 0.9,
              sz: 1.52,
              tag,
            });
          }
        }
      }
      tag++;
    });
  });
  return {
    blocks: kit.blocks,
    ground: "#08283a",
    light: GREEN,
    yaw: 0.62,
    pitch: 0.52,
    live: (b, s, o) => {
      if (!b.tag) return;
      if (signals.skill >= 0) {
        const chosen = b.tag === signals.skill + 1;
        o.glow = chosen ? 0.5 : -0.65;
        if (chosen) o.y = b.y * 1.16 + 0.4;
        return;
      }
      // A light runs up the towers, one after another.
      o.glow = Math.max(0, 1 - Math.abs(((s * 9 + b.tag * 5) % 60) - b.y) / 2) * 0.7;
    },
  };
}

const KNIGHT: [number, number][] = [
  [20, 0],
  [82, 0],
  [82, 8],
  [75, 13],
  [79, 34],
  [77, 56],
  [68, 74],
  [55, 86],
  [50, 99],
  [43, 88],
  [33, 82],
  [24, 70],
  [11, 58],
  [8, 49],
  [14, 42],
  [24, 44],
  [35, 53],
  [44, 53],
  [37, 40],
  [28, 27],
  [26, 13],
  [20, 8],
];

function chess(): Model {
  const kit = new Kit();
  const tile = 3;
  const square = (n: number) => (n - 3.5) * tile;
  for (const x of range(8)) {
    for (const z of range(8)) {
      const move = x === 2 && z === 5 ? 9 : x === 3 && z === 3 ? 8 : 0;
      kit.add(square(x), -0.9, square(z), (x + z) % 2 ? "#b5532f" : "#ffd9b8", {
        sx: 2.94,
        sy: 0.8,
        sz: 2.94,
        tag: move,
      });
    }
  }
  const knight = puff(KNIGHT, 30, 4, (x, y, z) =>
    y >= 20 && y <= 21 && x >= 10 && x <= 11 && Math.abs(z) >= 1 ? CORAL : WHITE,
  );
  kit.solid(knight, { x: square(4) + 0.5, y: -0.5, z: square(2), tag: 1, unit: 0.64 });
  const pawn = [3.2, 3.2, 2.6, 1.6, 1.6, 1.6, 2.4, 1.7, 2.4, 2.4, 1.7];
  for (const [x, z, color, tag] of [
    [1, 6, CORAL, 0],
    [2, 7, CORAL, 2],
    [6, 5, CORAL, 0],
    [0, 3, WHITE, 0],
    [7, 1, WHITE, 0],
  ] as const) {
    kit.solid(lathe(pawn, color), {
      x: square(x),
      y: -0.5,
      z: square(z),
      tag,
      unit: 0.46,
    });
  }
  return {
    blocks: kit.blocks,
    ground: "#35150f",
    light: YELLOW,
    yaw: 0.5,
    pitch: 0.42,
    // The knight breathes while a pawn tries its next move.
    live: (b, s, o) => {
      if (b.tag >= 8) o.glow = wave(s * 2.5) * 0.7;
      if (b.tag === 1) o.y += wave(s * 1.4) * 0.8;
      if (b.tag !== 2) return;
      const beat = s % 4;
      const there = clamp(beat - 0.5) - clamp(beat - 2.8);
      const eased = there * there * (3 - 2 * there);
      o.z -= eased * tile * 2;
      o.y += Math.sin(eased * Math.PI) * 5;
    },
  };
}

const BARS = 44;
function record(): Model {
  const kit = new Kit();
  const middle = 15;
  for (let x = -8; x <= 8; x++) {
    for (let y = -8; y <= 8; y++) {
      const r = Math.hypot(x, y);
      if (r > 8.4 || r < 0.6) continue;
      const mark = Math.abs(y) < 1 && x > 3;
      const color = r < 3.3 ? CORAL : mark ? "#8b5570" : Math.round(r) % 2 ? "#1a0711" : "#542240";
      kit.add(x, y + middle, r < 3.3 ? 0.4 : 0, color, { sz: 1.2, tag: 1 });
    }
  }
  for (const bar of range(BARS)) {
    const angle = (bar / BARS) * Math.PI * 2;
    for (const step of range(9)) {
      const r = 10 + step * 0.9;
      const color = step < 3 ? WHITE : step < 6 ? YELLOW : CORAL;
      kit.add(Math.cos(angle) * r, Math.sin(angle) * r + middle, 0, color, {
        sx: 0.72,
        sy: 0.95,
        sz: 1.2,
        rz: angle,
        tag: 100 + bar * 10 + step,
      });
    }
  }
  return {
    blocks: kit.blocks,
    ground: "#360c22",
    light: CORAL,
    yaw: 0.42,
    pitch: 0.12,
    live: (b, s, o) => {
      if (b.tag === 1) {
        const turn = -s * 0.9;
        const y = b.y - middle;
        o.x = b.x * Math.cos(turn) - y * Math.sin(turn);
        o.y = b.x * Math.sin(turn) + y * Math.cos(turn) + middle;
        o.rz = turn;
        return;
      }
      const bar = Math.floor((b.tag - 100) / 10);
      const step = (b.tag - 100) % 10;
      const beat = wave(s * 5.2) ** 3;
      const loud =
        1.5 + 3 * wave(bar * 0.9 + s * 3.1) + 2.6 * wave(bar * 0.43 - s * 2.3) + 1.8 * beat;
      const shown = clamp(loud - step);
      o.sx = b.sx * shown;
      o.sy = b.sy * (0.35 + 0.65 * shown);
      o.sz = b.sz * shown;
    },
  };
}

/** How many IPO dates each day of the drawing has. It is decoration, not real data. */
const DAYS = [0, 1, 0, 2, 1, 0, 0, 1, 3, 1, 0, 2, 0, 0, 2, 0, 1, 4, 1, 0, 0, 1, 1, 0, 2, 1, 0, 0];
function calendar(): Model {
  const kit = new Kit();
  const lean = 0.22;
  const put = (
    u: number,
    v: number,
    out: number,
    color: string,
    size: [number, number, number],
    tag = 0,
  ) => {
    const p = onPanel(u, v, out, lean, 0, 0);
    kit.add(p.x, p.y, p.z, color, { sx: size[0], sy: size[1], sz: size[2], rx: p.rx, tag });
  };
  for (const x of range(13)) {
    for (const y of range(12)) {
      put(x * 2 - 12, y * 2 + 1, 0, y > 9 ? CORAL : "#e7ecff", [2, 2, 0.8]);
    }
  }
  for (const x of range(6)) put(x * 4 - 10, 24.4, 0.4, WHITE, [0.8, 2.6, 0.8]);
  DAYS.forEach((count, day) => {
    const u = ((day % 7) - 3) * 3.5;
    const v = 16.8 - Math.floor(day / 7) * 4.5;
    put(u, v, 0.8, count ? "#b9c8ff" : "#cdd6f5", [3, 3.9, 0.8]);
    for (const n of range(count)) {
      const color = n === 3 ? CORAL : n === 2 ? YELLOW : BLUE;
      put(u, v, 1.8 + n * 1.3, color, [2.3, 2.9, 1.1], 1 + day * 10 + n);
    }
  });
  for (const x of range(13)) put(x * 2 - 12, 0.4, -4.4, SLATE, [2, 0.8, 8]);
  return {
    blocks: kit.blocks,
    ground: "#0a2468",
    light: YELLOW,
    yaw: -0.55,
    pitch: 0.16,
    // The dates come forward one after another.
    live: (b, s, o) => {
      if (!b.tag) return;
      const day = Math.floor((b.tag - 1) / 10);
      const step = (b.tag - 1) % 10;
      const out = clamp(wave(s * 1.2 - day * 0.24) * 2.2 - 0.35);
      o.z -= step * 1.3 * (1 - out) * Math.cos(lean);
      o.y -= step * 1.3 * (1 - out) * Math.sin(lean);
      o.glow = out * 0.15;
    },
  };
}

/** Open and close of each candle. It is decoration, not real prices. */
const CANDLES = [
  [2, 6],
  [6, 4],
  [4, 9],
  [9, 7],
  [7, 8],
  [8, 13],
  [13, 10],
  [10, 15],
  [15, 13],
  [13, 18],
  [18, 22],
] as const;
function candles(): Model {
  const kit = new Kit();
  CANDLES.forEach(([open, close], i) => {
    const x = (i - (CANDLES.length - 1) / 2) * 3.1;
    const color = close > open ? GREEN : CORAL;
    const low = Math.min(open, close);
    const high = Math.max(open, close);
    for (let y = low; y < high; y++) {
      for (const a of [-0.55, 0.55]) {
        for (const b of [-0.55, 0.55]) {
          kit.add(x + a, y + 0.5, b, color, { sx: 1.05, sz: 1.05, tag: 1 + i });
        }
      }
    }
    for (const y of [low - 2, low - 1, high, high + 1]) {
      if (y >= 0) kit.add(x, y + 0.5, 0, WHITE, { sx: 0.4, sy: 1, sz: 0.4, tag: 1 + i });
    }
    kit.add(x, -0.4, 0, "#14503f", { sx: 3, sy: 0.6, sz: 9 });
  });
  for (const n of range(42)) {
    const x = (n / 41 - 0.5) * 31;
    const y = 5 + (n / 41) ** 1.3 * 13 + Math.sin(n * 0.35) * 0.9;
    kit.add(x, y, 3, YELLOW, { sx: 0.7, sy: 0.42, sz: 0.5, tag: 50 + n });
  }
  return {
    blocks: kit.blocks,
    ground: "#062e27",
    light: GREEN,
    yaw: 0.5,
    pitch: 0.2,
    live: (b, s, o) => {
      if (b.tag >= 50) {
        o.glow = Math.max(0, 1 - Math.abs(((s * 16) % 60) - (b.tag - 50)) / 5) * 0.8;
      } else if (b.tag === CANDLES.length) {
        o.y += Math.sin(s * 2.4) * 1.2;
      } else if (b.tag) {
        o.y += Math.sin(s * 1.3 + b.tag * 0.8) * 0.25;
      }
    },
  };
}

const SHIRT: [number, number][] = [
  [39, 96],
  [44, 91],
  [50, 89],
  [56, 91],
  [61, 96],
  [80, 88],
  [100, 66],
  [87, 53],
  [77, 63],
  [77, 3],
  [23, 3],
  [23, 63],
  [13, 53],
  [0, 66],
  [20, 88],
];
/** A small `</>` printed on the shirt. */
const PRINT = [
  "...##.....#..##...",
  "..##......#...##..",
  ".##......##....##.",
  "##.......#......##",
  ".##.....##.....##.",
  "..##....#.....##..",
  "...##...#....##...",
];
export function shirt(): Model {
  const kit = new Kit();
  const rows = 38;
  const cells = puff(SHIRT, rows, 2, (x, y, z) => {
    const mark = PRINT[25 - y]?.[x - 10] === "#" && z > 0;
    return mark ? BLUE : y < 3 ? "#ffb59c" : WHITE;
  });
  kit.solid(cells, { unit: 0.68 });
  return {
    blocks: kit.blocks,
    ground: "#4a1a0c",
    light: BLUE,
    yaw: -0.4,
    pitch: 0.08,
    live: (b, s, o) => {
      o.z += Math.sin(b.x * 0.35 + b.y * 0.12 - s * 2) * 0.05 * (24 - b.y);
    },
  };
}

/** What a project gets until someone draws a model for it. */
function crate(): Model {
  const kit = new Kit();
  const cells = new Map<string, string>();
  for (const x of range(9)) {
    for (const y of range(9)) {
      for (const z of range(9)) {
        const edges = [x, y, z].filter((n) => n === 0 || n === 8).length;
        if (edges >= 1) cells.set(`${x - 4},${y},${z - 4}`, edges >= 2 ? WHITE : BLUE);
      }
    }
  }
  kit.solid(cells);
  return {
    blocks: kit.blocks,
    ground: "#101a3a",
    light: CORAL,
    yaw: 0.6,
    pitch: 0.4,
    live: (b, s, o) => {
      const open = 1 + wave(s * 1.2) * 0.25;
      o.x *= open;
      o.z *= open;
      o.y = 4 + (b.y - 4) * open;
    },
  };
}

export const projectModels: Record<ModelName, () => Model> = {
  chess,
  record,
  calendar,
  candles,
  crate,
};

/** One flight of stairs for each job, with me at the top. */
export function stairs(jobs: number): Model {
  const kit = new Kit();
  const colors = [BLUE, GREEN, YELLOW, CORAL];
  const steps = Math.max(12, jobs * 6);
  const each = steps / jobs;
  const left = -(steps - 1);
  for (const step of range(steps)) {
    const color = colors[Math.floor(step / each) % colors.length] ?? BLUE;
    for (const y of range(step + 1)) {
      for (const z of range(4)) {
        if (y < step && z < 3 && step < steps - 1) continue;
        kit.add(left + step * 2, y, z * 2 - 3, y === step ? WHITE : color, {
          sx: 1.94,
          sz: 1.94,
        });
      }
    }
  }
  const top = steps;
  const x = left + (steps - 1) * 2 - 0.4;
  for (const side of [-0.6, 0.6]) {
    kit.add(x, top + 0.6, side, INK, { sx: 0.9, sy: 2.2, sz: 0.9, tag: 1 });
    kit.add(x, top + 2.8, side, CORAL, { sx: 1.2, sy: 2.4, sz: 1.15, tag: 1 });
  }
  kit.add(x, top + 5, 0, "#c98a62", { sx: 1.7, sy: 1.7, sz: 1.7, tag: 1 });
  kit.add(x, top + 6, 0, "#1d1420", { sx: 1.9, sy: 0.6, sz: 1.9, tag: 1 });
  kit.add(x, top + 2.8, 1.6, "#c98a62", { sx: 0.7, sy: 2.2, sz: 0.7, tag: 1 });
  kit.add(x, top + 4.4, -1.6, "#c98a62", { sx: 0.7, sy: 2.2, sz: 0.7, tag: 2 });
  kit.add(x + 1.2, top + 4.4, -2.6, WHITE, { sx: 0.4, sy: 9, sz: 0.4 });
  for (const a of range(8)) {
    for (const y of range(5)) {
      kit.add(x + 1.9 + a * 0.8, top + 5 + y * 0.8, -2.6, (a + y) % 2 ? YELLOW : CORAL, {
        size: 0.78,
        tag: 10 + a,
      });
    }
  }
  return {
    blocks: kit.blocks,
    ground: "#171c33",
    light: YELLOW,
    yaw: -0.42,
    pitch: 0.24,
    live: (b, s, o) => {
      if (b.tag >= 10) o.z += Math.sin(s * 4 - (b.tag - 10) * 0.7) * 0.1 * (b.tag - 8);
      else if (b.tag) o.y += Math.abs(Math.sin(s * 2.4)) * (b.tag === 2 ? 0.9 : 0.35);
    },
  };
}

/** A graduation cap on three books. */
export function cap(): Model {
  const kit = new Kit();
  [CORAL, YELLOW, GREEN].forEach((color, book) => {
    const turn = [0.12, -0.16, 0.06][book] ?? 0;
    for (const x of range(9)) {
      for (const z of range(6)) {
        const u = x * 2 - 8;
        const v = z * 2 - 5;
        const spine = x === 0 || z === 0;
        kit.add(
          u * Math.cos(turn) + v * Math.sin(turn),
          book * 2.3,
          v * Math.cos(turn) - u * Math.sin(turn),
          spine ? color : WHITE,
          { sx: 1.96, sy: spine ? 2.1 : 1.5, sz: 1.96, ry: turn },
        );
      }
    }
  });
  kit.solid(lathe([6.5, 6.5, 6.5, 6.5, 6.5, 6.2], BLUE), { y: 6.4, unit: 0.76 });
  for (const a of range(11)) {
    for (const c of range(11)) {
      const u = (a - 5) * 1.4;
      const v = (c - 5) * 1.4;
      kit.add((u + v) * Math.SQRT1_2, 11.4, (v - u) * Math.SQRT1_2, "#3158e0", {
        sx: 1.38,
        sy: 0.8,
        sz: 1.38,
        ry: Math.PI / 4,
      });
    }
  }
  kit.add(0, 12.1, 0, YELLOW, { size: 1.2 });
  for (const n of range(9)) kit.add(n * 0.62 + 0.9, 12, n * 0.62 + 0.9, YELLOW, { size: 0.5 });
  for (const n of range(8)) {
    kit.add(6.4, 11 - n * 0.7, 6.4, YELLOW, { size: n > 5 ? 1.1 : 0.55, tag: 1 + n });
  }
  return {
    blocks: kit.blocks,
    ground: "#101f52",
    light: CORAL,
    yaw: 0.35,
    pitch: 0.36,
    live: (b, s, o) => {
      if (b.tag) o.x += Math.sin(s * 1.8) * 0.12 * b.tag;
    },
  };
}

/** A paper plane. It flies away when a message is sent, and comes back. */
export function plane(): Model {
  const kit = new Kit();
  for (const k of range(27)) {
    const x = 13 - k;
    const wing = k * 0.42;
    for (let w = 0; w <= wing; w++) {
      for (const side of w === 0 ? [1] : [1, -1]) {
        kit.add(x, w * 0.24, w * side, w > wing - 1.2 ? "#cfdaff" : WHITE, { sy: 0.36 });
      }
    }
    for (let d = 1; d <= k * 0.2; d++) kit.add(x, -d * 0.9, 0, "#9fb4ff", { sz: 0.4 });
  }
  for (const n of range(8)) {
    kit.add(-17 - n * 2.2, -Math.sin(n * 0.45) * 3 - 1, n * 0.5, YELLOW, {
      size: 0.75 - n * 0.03,
      tag: 1 + n,
    });
  }
  const flight = (b: Block, s: number, o: Block) => {
    o.y += Math.sin(s * 1.5 + b.x * 0.04) * 0.9;
    if (b.tag) o.glow = Math.max(0, 1 - ((s * 7 + b.tag) % 12) / 4) * 0.6;
    const since = (performance.now() - signals.sentAt) / 1000;
    if (since > 3.4) return;
    const away = since < 1.7 ? (since / 1.7) ** 3 * 110 : -((1 - (since - 1.7) / 1.7) ** 3) * 110;
    o.x += away;
    o.y += away * 0.45;
  };
  return {
    blocks: kit.blocks,
    ground: "#2445d4",
    light: YELLOW,
    yaw: -0.55,
    pitch: 0.5,
    live: flight,
  };
}
