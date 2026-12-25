import { ExtrudeGeometry, Group } from "three";
import { add, ball, box, group as cluster, lathe, outline, paint } from "../shapes";
import { type Model, mix, smooth } from "./scene";

/** Morphy's Opera Game, Paris 1858. */
const GAME =
  "e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8".split(
    " ",
  );
const PAUSE = 7;
const BEAT = 1.15;
const BACK = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"] as const;
type Kind = (typeof BACK)[number] | "pawn";

const spot = (square: string): [number, number] => [
  square.charCodeAt(0) - 100.5,
  4.5 - Number(square[1]),
];

function shapes() {
  const foot: [number, number][] = [
    [0, 0],
    [0.4, 0],
    [0.4, 0.12],
    [0.3, 0.2],
  ];
  return {
    pawn: lathe([
      ...foot,
      [0.14, 0.42],
      [0.24, 0.52],
      [0.12, 0.56],
      [0.22, 0.72],
      [0.14, 0.9],
      [0, 0.95],
    ]),
    rook: lathe([
      ...foot,
      [0.2, 0.4],
      [0.2, 0.75],
      [0.32, 0.82],
      [0.32, 1.08],
      [0.2, 1.08],
      [0.2, 0.98],
      [0, 0.98],
    ]),
    bishop: lathe([
      ...foot,
      [0.15, 0.5],
      [0.13, 0.82],
      [0.25, 0.9],
      [0.12, 0.95],
      [0.22, 1.12],
      [0.12, 1.32],
      [0.05, 1.36],
      [0, 1.44],
    ]),
    queen: lathe([
      ...foot,
      [0.18, 0.5],
      [0.14, 1.02],
      [0.27, 1.1],
      [0.14, 1.16],
      [0.28, 1.5],
      [0.12, 1.5],
      [0.08, 1.62],
      [0, 1.64],
    ]),
    king: lathe([
      ...foot,
      [0.2, 0.5],
      [0.16, 1.12],
      [0.29, 1.2],
      [0.16, 1.26],
      [0.26, 1.58],
      [0, 1.66],
    ]),
    knight: lathe([...foot, [0.24, 0.3], [0, 0.32]]),
  };
}

/** A chess board that plays a famous game. */
export function createChess(): Model {
  const group = new Group();
  const light = paint("#ffffff");
  const dark = paint("#ff6a5c");
  const pale = paint("#a9b4ff");
  const deep = paint("#2a34d2");
  add(group, box, paint("#ffe95c"), [9, 0.5, 9], [0, -0.32, 0]);
  add(group, box, paint("#0a13d8"), [90, 0.2, 60], [0, -0.7, 0]);
  for (let i = 0; i < 64; i++) {
    const x = i % 8;
    const z = Math.floor(i / 8);
    add(group, box, (x + z) % 2 ? deep : pale, [1, 0.14, 1], [x - 3.5, -0.05, z - 3.5]);
  }
  const forms = shapes();
  const horse = new ExtrudeGeometry(
    outline([
      [-0.26, 0.2],
      [0.28, 0.2],
      [0.3, 0.55],
      [0.22, 0.95],
      [0.04, 1.2],
      [-0.02, 1.36],
      [-0.1, 1.2],
      [-0.42, 0.92],
      [-0.4, 0.76],
      [-0.26, 0.74],
      [-0.08, 0.82],
      [-0.24, 0.5],
    ]),
    { depth: 0.24, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 },
  );
  horse.translate(0, 0, -0.12);

  const pieces = [..."abcdefgh"].flatMap((file, i) =>
    ([1, 2, 7, 8] as const).map((rank) => {
      const kind: Kind = rank === 1 || rank === 8 ? (BACK[i] ?? "pawn") : "pawn";
      const color = rank < 3 ? light : dark;
      const body = cluster(group);
      add(body, forms[kind], color, [1, 1, 1], [0, 0, 0]);
      if (kind === "knight")
        add(
          body,
          horse,
          color,
          [1, 1, 1],
          [0, 0, 0],
          [0, rank < 3 ? -Math.PI / 2 : Math.PI / 2, 0],
        );
      if (kind === "king") {
        add(body, box, color, [0.09, 0.32, 0.09], [0, 1.78, 0]);
        add(body, box, color, [0.24, 0.09, 0.09], [0, 1.8, 0]);
      }
      if (kind === "queen") add(body, ball, color, [0.08, 0.08, 0.08], [0, 1.7, 0]);
      return { body, home: `${file}${rank}`, at: "", gone: false };
    }),
  );
  let done = -1;
  let last: { piece: (typeof pieces)[number]; from: string; to: string }[] = [];
  let taken: (typeof pieces)[number] | undefined;

  function play(count: number) {
    if (count === done) return;
    done = count;
    for (const piece of pieces) {
      piece.at = piece.home;
      piece.gone = false;
    }
    last = [];
    taken = undefined;
    for (const move of GAME.slice(0, count)) {
      const from = move.slice(0, 2);
      const to = move.slice(2);
      taken = pieces.find(({ at, gone }) => at === to && !gone);
      if (taken) taken.gone = true;
      const steps = [[from, to]];
      if (move === "e1c1") steps.push(["a1", "d1"]);
      last = steps.flatMap(([a = "", b = ""]) => {
        const piece = pieces.find(({ at, gone }) => at === a && !gone);
        if (!piece) return [];
        piece.at = b;
        return [{ piece, from: a, to: b }];
      });
    }
    for (const { body, at, gone } of pieces) {
      const [x, z] = spot(at);
      body.position.set(x, 0, z);
      body.scale.setScalar(1);
      body.visible = !gone;
    }
  }

  return {
    group,
    update({ t, seconds, x }) {
      const clock = (seconds / BEAT + 3) % (GAME.length + PAUSE);
      const count = Math.min(GAME.length, Math.floor(clock) + 1);
      const part = count === GAME.length && clock > GAME.length ? 1 : clock % 1;
      play(count);
      const go = smooth(0.1, 0.62, part);
      for (const { piece, from, to } of last) {
        const [ax, az] = spot(from);
        const [bx, bz] = spot(to);
        piece.body.position.set(mix(ax, bx, go), Math.sin(go * Math.PI) * 1.3, mix(az, bz, go));
      }
      if (taken) {
        const left = 1 - smooth(0.45, 0.65, part);
        taken.body.visible = left > 0.02;
        taken.body.scale.setScalar(Math.max(0.02, left));
      }
      return {
        target: [0, 0.35, 0],
        size: [9.6, 7.4],
        yaw: mix(-0.35, 1.05, t) + x * 0.08,
        pitch: mix(0.42, 0.72, t),
      };
    },
  };
}
