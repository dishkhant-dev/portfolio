import { dice } from "../layout";
import { type } from "../materials";

/** Draws one frame of a project's screen. */
export type Screen = (
  pen: CanvasRenderingContext2D,
  width: number,
  height: number,
  seconds: number,
  family: string,
) => void;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

/** Morphy's Opera Game, Paris 1858. Each move is from, to, and how players write it. */
const GAME =
  `e2e4 e4,e7e5 e5,g1f3 Nf3,d7d6 d6,d2d4 d4,c8g4 Bg4,d4e5 dxe5,g4f3 Bxf3,d1f3 Qxf3,d6e5 dxe5,
f1c4 Bc4,g8f6 Nf6,f3b3 Qb3,d8e7 Qe7,b1c3 Nc3,c7c6 c6,c1g5 Bg5,b7b5 b5,c3b5 Nxb5,c6b5 cxb5,
c4b5 Bxb5+,b8d7 Nbd7,e1c1 O-O-O,a8d8 Rd8,d1d7 Rxd7,d8d7 Rxd7,h1d1 Rd1,e7e6 Qe6,b5d7 Bxd7+,
f6d7 Nxd7,b3b8 Qb8+,d7b8 Nxb8,d1d8 Rd8#`
    .split(",")
    .map((move) => move.trim().split(" ") as [string, string]);

type Board = Map<string, string>;
const START: Board = new Map();
[..."RNBQKBNR"].forEach((piece, i) => {
  const file = "abcdefgh"[i];
  START.set(`${file}1`, `w${piece}`)
    .set(`${file}2`, "wP")
    .set(`${file}7`, "bP")
    .set(`${file}8`, `b${piece}`);
});
const POSITIONS = GAME.reduce<Board[]>(
  (boards, [squares]) => {
    const next = new Map(boards.at(-1));
    const from = squares.slice(0, 2);
    const to = squares.slice(2);
    next.set(to, next.get(from) ?? "");
    next.delete(from);
    if (squares === "e1c1") next.set("d1", "wR").delete("a1");
    boards.push(next);
    return boards;
  },
  [START],
);

/** Draws a chess piece in a box that is 100 wide. */
function piece(pen: CanvasRenderingContext2D, kind: string, x: number, y: number, size: number) {
  pen.save();
  pen.translate(x, y);
  pen.scale(size / 100, size / 100);
  pen.fillStyle = kind[0] === "w" ? "#fffaf0" : "#26120f";
  pen.strokeStyle = kind[0] === "w" ? "#5c2a20" : "#f0a38f";
  pen.lineWidth = 4;
  pen.lineJoin = "round";
  pen.beginPath();
  const poly = (...points: number[]) => {
    points.forEach((value, i) => {
      if (i % 2) return;
      if (i) pen.lineTo(value, points[i + 1] ?? 0);
      else pen.moveTo(value, points[1] ?? 0);
    });
    pen.closePath();
  };
  const disc = (a: number, b: number, r: number) => {
    pen.moveTo(a + r, b);
    pen.arc(a, b, r, 0, Math.PI * 2);
  };
  const foot = () => poly(22, 88, 78, 88, 74, 76, 26, 76);
  switch (kind[1]) {
    case "P":
      poly(28, 88, 72, 88, 58, 52, 42, 52);
      disc(50, 38, 16);
      break;
    case "R":
      foot();
      poly(
        32,
        76,
        68,
        76,
        65,
        38,
        74,
        38,
        74,
        16,
        62,
        16,
        62,
        24,
        55,
        24,
        55,
        16,
        45,
        16,
        45,
        24,
        38,
        24,
        38,
        16,
        26,
        16,
        26,
        38,
        35,
        38,
      );
      break;
    case "N":
      foot();
      poly(
        34,
        76,
        74,
        76,
        72,
        44,
        60,
        22,
        48,
        10,
        46,
        20,
        28,
        34,
        18,
        50,
        24,
        58,
        40,
        52,
        46,
        54,
        36,
        66,
      );
      break;
    case "B":
      foot();
      poly(36, 76, 64, 76, 60, 62, 68, 46, 50, 18, 32, 46, 40, 62);
      disc(50, 14, 6);
      break;
    case "Q":
      foot();
      poly(30, 76, 70, 76, 84, 28, 66, 48, 60, 18, 50, 46, 40, 18, 34, 48, 16, 28);
      break;
    default:
      foot();
      poly(
        30,
        76,
        70,
        76,
        80,
        42,
        58,
        40,
        58,
        28,
        66,
        28,
        66,
        18,
        58,
        18,
        58,
        8,
        42,
        8,
        42,
        18,
        34,
        18,
        34,
        28,
        42,
        28,
        42,
        40,
        20,
        42,
      );
  }
  pen.stroke();
  pen.fill();
  pen.restore();
}

export const chess: Screen = (pen, w, h, s, family) => {
  pen.fillStyle = "#2a0f0c";
  pen.fillRect(0, 0, w, h);
  const beat = s / 1.15;
  const turn = Math.floor(beat) % (GAME.length + 5);
  const move = Math.min(turn, GAME.length - 1);
  const part = turn < GAME.length ? smooth(clamp((beat % 1) * 2.2)) : 1;
  const [squares = "e2e4"] = GAME[move] ?? [];
  const from = squares.slice(0, 2);
  const to = squares.slice(2);
  const q = (h - 40) / 8;
  const place = (square: string): [number, number] => [
    20 + "abcdefgh".indexOf(square[0] ?? "a") * q,
    20 + (8 - Number(square[1])) * q,
  ];
  for (let i = 0; i < 64; i++) {
    const a = i % 8;
    const b = Math.floor(i / 8);
    const name = `${"abcdefgh"[a]}${8 - b}`;
    pen.fillStyle = (a + b) % 2 ? "#b5452f" : "#ffd3b0";
    if (name === from || name === to) pen.fillStyle = "#ffb52e";
    pen.fillRect(20 + a * q, 20 + b * q, q + 0.5, q + 0.5);
  }
  for (const [square, kind] of POSITIONS[move] as Board) {
    if (square === from || (square === to && part > 0.8)) continue;
    const [x, y] = place(square);
    piece(pen, kind, x, y, q);
  }
  const [x1, y1] = place(from);
  const [x2, y2] = place(to);
  piece(pen, POSITIONS[move]?.get(from) ?? "wP", x1 + (x2 - x1) * part, y1 + (y2 - y1) * part, q);

  const x = h + 14;
  pen.fillStyle = "#ffffff";
  type(pen, family, "Game review", x, 62, 40, { weight: 700, fit: w - x - 20 });
  const top = Math.max(0, Math.floor(move / 2) - 4);
  for (let row = top; row < top + 6; row++) {
    const y = 122 + (row - top) * 46;
    for (const side of [0, 1]) {
      const n = row * 2 + side;
      const note = GAME[n]?.[1];
      if (!note || n > move) continue;
      pen.fillStyle = n === move ? "#ffb52e" : "#ffd9cc";
      type(pen, family, note, x + 52 + side * 120, y, 28, {
        weight: 600,
        style: "normal",
        fit: 112,
      });
    }
    if (row * 2 <= move) {
      pen.fillStyle = "#d98f7d";
      type(pen, family, `${row + 1}.`, x, y, 28, { weight: 500, style: "normal" });
    }
  }
  const verdict = move === 30 ? "Brilliant" : move === 32 ? "Checkmate" : "";
  if (verdict) {
    pen.fillStyle = "#ffb52e";
    pen.fillRect(x, h - 104, w - x - 20, 84);
    pen.fillStyle = "#2a0f0c";
    type(pen, family, verdict, x + 20, h - 47, 42, { weight: 800, fit: w - x - 60 });
  }
};

export const music: Screen = (pen, w, h, s, family) => {
  pen.fillStyle = "#1a0626";
  pen.fillRect(0, 0, w, h);
  // Cover art: circles that move with the beat.
  const beat = Math.abs(Math.sin(s * 3.4)) ** 4;
  pen.save();
  pen.beginPath();
  pen.rect(36, 36, 236, 236);
  pen.clip();
  pen.fillStyle = "#ff3d8b";
  pen.fillRect(36, 36, 236, 236);
  ["#ffb02e", "#7b2dff", "#ffffff", "#1a0626"].forEach((color, i) => {
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(154, 172, (108 - i * 30) * (1 + beat * 0.09), 0, Math.PI * 2);
    pen.fill();
  });
  pen.restore();
  pen.fillStyle = "#fff";
  type(pen, family, "Yo Music", 304, 98, 62, { weight: 800, fit: w - 340 });
  pen.fillStyle = "#e9c6ff";
  type(pen, family, "Playing offline", 304, 146, 32, { weight: 500, style: "normal" });
  // The words light up one after another.
  const word = (s * 0.8) % 4;
  [0.72, 0.9, 0.58].forEach((length, i) => {
    pen.fillStyle = "#54306b";
    pen.fillRect(304, 184 + i * 32, (w - 340) * length, 14);
    pen.fillStyle = "#ffb02e";
    pen.fillRect(304, 184 + i * 32, (w - 340) * length * clamp(word - i), 14);
  });
  const bars = 46;
  const wide = (w - 72) / bars;
  for (let i = 0; i < bars; i++) {
    const loud =
      0.18 +
      0.34 * (Math.sin(i * 0.5 + s * 4.1) * 0.5 + 0.5) +
      0.3 * (Math.sin(i * 1.27 - s * 5.3) * 0.5 + 0.5) +
      0.18 * beat;
    const tall = loud * 170;
    pen.fillStyle = i / bars < (s * 0.03) % 1 ? "#ff3d8b" : "#ffffff";
    pen.fillRect(36 + i * wide, 400 - tall / 2, wide * 0.56, tall);
  }
};

export const calendar: Screen = (pen, w, h, s, family) => {
  pen.fillStyle = "#eef3ff";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#0c2f9e";
  pen.fillRect(0, 0, w, 84);
  pen.fillStyle = "#fff";
  type(pen, family, "IPO dates", 30, 57, 44, { weight: 700 });
  const kinds = [
    ["Opens", "#1f63ff"],
    ["Allotment", "#ff8a1f"],
    ["Lists", "#0f9d58"],
  ] as const;
  kinds.forEach(([name, color], i) => {
    pen.fillStyle = color;
    pen.fillRect(w - 470 + i * 156, 28, 146, 32);
    pen.fillStyle = "#fff";
    type(pen, family, name, w - 397 + i * 156, 53, 24, {
      weight: 600,
      style: "normal",
      align: "center",
    });
  });
  const wide = (w - 48) / 7;
  const tall = (h - 108) / 5;
  const today = Math.floor(s * 0.9) % 35;
  for (let day = 0; day < 35; day++) {
    const x = 24 + (day % 7) * wide;
    const y = 96 + Math.floor(day / 7) * tall;
    pen.fillStyle = day === today ? "#cfdcff" : "#fff";
    pen.fillRect(x + 3, y + 3, wide - 6, tall - 6);
    pen.fillStyle = "#4a5a8c";
    type(pen, family, String((day % 31) + 1), x + 12, y + 32, 22, { weight: 600, style: "normal" });
  }
  // Each one opens, then has its allotment, then lists.
  for (const [i, start] of [1, 8, 11, 16, 22].entries()) {
    [0, 4, 6].forEach((after, kind) => {
      const day = start + after;
      if (day > today + 1 || day > 34) return;
      const x = 24 + (day % 7) * wide;
      const y = 96 + Math.floor(day / 7) * tall;
      pen.fillStyle = kinds[kind]?.[1] ?? "#1f63ff";
      pen.fillRect(x + 12, y + 42 + (i % 2) * 15, wide - 24, 11);
    });
  }
};

export const candles: Screen = (pen, w, h, s, family) => {
  pen.fillStyle = "#04231d";
  pen.fillRect(0, 0, w, h);
  pen.strokeStyle = "#0f4a3d";
  pen.lineWidth = 2;
  for (let y = 100; y < h; y += 74) {
    pen.beginPath();
    pen.moveTo(0, y);
    pen.lineTo(w, y);
    pen.stroke();
  }
  // Made-up prices that go on for ever.
  const price = (n: number) =>
    Math.sin(n * 0.31) * 46 + Math.sin(n * 0.113 + 2) * 74 + Math.sin(n * 1.7) * 17;
  const wide = 30;
  const shift = s * 1.4;
  const whole = Math.floor(shift);
  const count = Math.ceil(w / wide) + 1;
  const level = (value: number) => h * 0.56 - value;
  const average: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const n = whole + i;
    const x = (i - (shift - whole)) * wide;
    const open = price(n);
    const close = price(n + 1);
    const roll = dice(n * 7 + 3);
    pen.fillStyle = close > open ? "#2be3a0" : "#ff5d48";
    const top = level(Math.max(open, close));
    const tall = Math.max(5, Math.abs(open - close));
    pen.fillRect(x + 5, top, wide - 10, tall);
    pen.fillRect(x + wide / 2 - 1.5, top - 8 - roll() * 22, 3, tall + 18 + roll() * 36);
    average.push([
      x + wide / 2,
      level((price(n - 4) + price(n - 2) + price(n) + price(n + 1)) / 4),
    ]);
  }
  pen.strokeStyle = "#ffcf5a";
  pen.lineWidth = 6;
  pen.beginPath();
  average.forEach(([x, y], i) => {
    if (i) pen.lineTo(x, y);
    else pen.moveTo(x, y);
  });
  pen.stroke();
  pen.fillStyle = "#04231d";
  pen.fillRect(0, 0, w, 84);
  pen.fillStyle = "#fff";
  type(pen, family, "Testing a rule", 30, 58, 44, { weight: 700 });
  pen.fillStyle = "#8fd9c2";
  type(pen, family, "Sample prices", w - 30, 56, 28, {
    weight: 500,
    style: "normal",
    align: "right",
  });
};

/** For a project that has no screen of its own yet: a small terminal. */
export const terminal: Screen = (pen, w, h, s, family) => {
  pen.fillStyle = "#0a1330";
  pen.fillRect(0, 0, w, h);
  const roll = dice(31);
  for (let line = 0; line < 9; line++) {
    let x = 40 + Math.floor(roll() * 3) * 40;
    const shown = clamp(((s * 2) % 14) - line);
    for (let n = 0; n < 5; n++) {
      const width = 40 + roll() * 130;
      pen.fillStyle =
        ["#7f9bff", "#ffffff", "#ffb443", "#56e0a0"][Math.floor(roll() * 4)] ?? "#fff";
      if (shown * 5 > n && x + width < w - 40) pen.fillRect(x, 110 + line * 42, width, 18);
      x += width + 18;
    }
  }
  pen.fillStyle = "#fff";
  type(pen, family, "New project", 40, 72, 44, { weight: 700 });
};
