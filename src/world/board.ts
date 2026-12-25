import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  type MeshStandardMaterial,
} from "three";
import { cardPlace, dice, MEMORY, PORT, POWER, type Point, type plan, ROM, SMALL } from "./layout";
import { glowing, lineMaterial, materials, print, type } from "./materials";

const CELL = 0.5;
const WAYS: Point[] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

/** Collects many boxes or tubes and draws them in one go. */
class Many {
  private list: { matrix: Matrix4; color?: string }[] = [];
  constructor(
    private geometry: BufferGeometry,
    private material: Material,
    private shadow = true,
  ) {}

  add(x: number, y: number, z: number, sx: number, sy: number, sz: number, color?: string) {
    const matrix = new Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z);
    this.list.push({ matrix, ...(color && { color }) });
  }

  build() {
    const mesh = new InstancedMesh(this.geometry, this.material, this.list.length);
    this.list.forEach(({ matrix, color }, i) => {
      mesh.setMatrixAt(i, matrix);
      if (color) mesh.setColorAt(i, new Color(color));
    });
    mesh.castShadow = this.shadow;
    mesh.receiveShadow = this.shadow;
    mesh.frustumCulled = false;
    return mesh;
  }
}

/** Flat lines with their length, so that light can run along them. */
class Lines {
  private position: number[] = [];
  private line: number[] = [];
  private index: number[] = [];

  add(points: Point[], width: number, seed: number, y: number) {
    let walked = 0;
    points.slice(1).forEach((end, i) => {
      const start = points[i] as Point;
      const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
      if (length === 0) return;
      const ux = (end[0] - start[0]) / length;
      const uz = (end[1] - start[1]) / length;
      const half = width / 2;
      const first = this.position.length / 3;
      for (const [along, side] of [
        [-half * 0.5, -half],
        [-half * 0.5, half],
        [length + half * 0.5, -half],
        [length + half * 0.5, half],
      ] as const) {
        this.position.push(start[0] + ux * along - uz * side, y, start[1] + uz * along + ux * side);
        this.line.push(walked + along, seed);
      }
      this.index.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
      walked += length;
    });
  }

  build(material: MeshStandardMaterial) {
    const geometry = new BufferGeometry();
    const count = this.position.length / 3;
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(this.position), 3));
    geometry.setAttribute("aLine", new BufferAttribute(new Float32Array(this.line), 2));
    const up = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) up[i * 3 + 1] = 1;
    geometry.setAttribute("normal", new BufferAttribute(up, 3));
    geometry.setIndex(this.index);
    const mesh = new Mesh(geometry, material);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    return mesh;
  }
}

/** Moves a line to its side, so that several can run next to each other. */
function beside(points: Point[], gap: number): Point[] {
  return points.map((point, i) => {
    const before = points[i - 1] ?? point;
    const after = points[i + 1] ?? point;
    const one = Math.atan2(point[1] - before[1], point[0] - before[0]);
    const two = Math.atan2(after[1] - point[1], after[0] - point[0]);
    const a = i === 0 ? two : one;
    const b = i === points.length - 1 ? one : two;
    let turn = b - a;
    if (turn > Math.PI) turn -= Math.PI * 2;
    if (turn < -Math.PI) turn += Math.PI * 2;
    const middle = a + turn / 2;
    const reach = gap / Math.max(0.35, Math.cos(turn / 2));
    return [point[0] - Math.sin(middle) * reach, point[1] + Math.cos(middle) * reach];
  });
}

export function createBoard(
  { board, route }: ReturnType<typeof plan>,
  projects: number,
  family: string,
) {
  const group = new Group();
  const { left, right, back, front } = board;
  const columns = Math.round((right - left) / CELL);
  const rows = Math.round((front - back) / CELL);
  const taken = new Uint8Array(columns * rows);
  const cell = (x: number, z: number) => [
    Math.round((x - left) / CELL),
    Math.round((z - back) / CELL),
  ];
  const isTaken = (a: number, b: number) =>
    a < 2 || b < 2 || a >= columns - 2 || b >= rows - 2 || taken[b * columns + a] !== 0;
  function reserve(x: number, z: number, width: number, depth: number) {
    const [a1 = 0, b1 = 0] = cell(x - width / 2, z - depth / 2);
    const [a2 = 0, b2 = 0] = cell(x + width / 2, z + depth / 2);
    for (let b = Math.max(0, b1); b <= Math.min(rows - 1, b2); b++) {
      for (let a = Math.max(0, a1); a <= Math.min(columns - 1, a2); a++) taken[b * columns + a] = 1;
    }
  }
  function isFree(x: number, z: number, width: number, depth: number) {
    const [a1 = 0, b1 = 0] = cell(x - width / 2, z - depth / 2);
    const [a2 = 0, b2 = 0] = cell(x + width / 2, z + depth / 2);
    for (let b = b1; b <= b2; b++) {
      for (let a = a1; a <= a2; a++) if (isTaken(a, b)) return false;
    }
    return true;
  }

  // The board itself.
  const thick = 1.1;
  const plate = new Mesh(new BoxGeometry(right - left, thick, front - back), materials.mask);
  plate.position.set((left + right) / 2, -thick / 2, (front + back) / 2);
  plate.receiveShadow = true;
  group.add(plate);

  // The big parts and the main line need room.
  const parts: [number, number, number, number][] = [
    [0, 0, 29, 21],
    [MEMORY[0], MEMORY[1] - 0.5, 27, 13],
    [SMALL[0], SMALL[1], 17, 14],
    [POWER[0], POWER[1] - 1, 23, 13],
    [ROM[0], ROM[1], 13, 8],
    [PORT[0], PORT[1] + 1, 15, 9],
    ...Array.from({ length: projects }, (_, i): [number, number, number, number] => {
      const [x, z] = cardPlace(i);
      return [x, z, 24, 5];
    }),
  ];
  for (const part of parts) reserve(...part);
  route.slice(1).forEach((end, i) => {
    const start = route[i] as Point;
    const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    for (let step = 0; step <= length; step += 1) {
      reserve(
        start[0] + ((end[0] - start[0]) * step) / length,
        start[1] + ((end[1] - start[1]) * step) / length,
        4,
        4,
      );
    }
  });

  // My name, printed big between the processor and the projects.
  const title = print(
    62,
    9,
    (pen, width, height) => {
      pen.fillStyle = "#dff5e8";
      type(pen, family, "DISH KHANT", width / 2, height * 0.84, height * 1.05, {
        weight: 700,
        fit: width * 0.98,
        align: "center",
      });
    },
    24,
  );
  title.position.set(-12, 0.03, 20.5);
  if (projects <= 4) {
    group.add(title);
    reserve(-12, 20.5, 62, 9);
  }

  // Small parts, scattered like on a real board.
  const roll = dice(2024);
  const box = new BoxGeometry(1, 1, 1);
  const tube = new CylinderGeometry(0.5, 0.5, 1, 20);
  const bodies = new Many(box, materials.chip);
  const tans = new Many(box, materials.tan);
  const metal = new Many(box, materials.steel);
  const pins = new Many(box, materials.gold);
  const cans = new Many(tube, materials.dark);
  const lids = new Many(tube, materials.steel);
  const coils = new Many(box, materials.dark);
  const lamps = new Many(box, glowing("#ffffff"), false);
  const vias = new Many(tube, materials.gold, false);
  const holes = new Many(tube, materials.black, false);
  const silk = new Lines();
  const seeds: { x: number; z: number; way: number; count: number }[] = [];
  const pick = (from: number, to: number) => from + roll() * (to - from);
  const place = () => [pick(left + 3, right - 3), pick(back + 3, front - 3)] as const;
  const snap = (value: number) => Math.round(value / CELL) * CELL;

  function outline(x: number, z: number, width: number, depth: number) {
    const a = width / 2;
    const b = depth / 2;
    silk.add(
      [
        [x - a, z - b],
        [x + a, z - b],
        [x + a, z + b],
        [x - a, z + b],
        [x - a, z - b],
      ],
      0.07,
      0,
      0.02,
    );
  }

  for (let n = 0; n < 340; n++) {
    const [px, pz] = place();
    const x = snap(px);
    const z = snap(pz);
    const kind = roll();
    if (kind < 0.42) {
      const w = snap(pick(2, 5.5));
      const d = snap(pick(2, 4));
      if (!isFree(x, z, w + 2, d + 2.4)) continue;
      reserve(x, z, w + 0.8, d + 1.6);
      bodies.add(x, 0.34, z, w, 0.5, d);
      const legs = Math.floor(w / 0.5);
      for (let i = 0; i < legs; i++) {
        const lx = x + (i - (legs - 1) / 2) * 0.5;
        for (const side of [-1, 1]) pins.add(lx, 0.12, z + side * (d / 2 + 0.22), 0.2, 0.16, 0.5);
      }
      outline(x, z, w + 0.9, d + 1.6);
      lamps.add(x - w / 2 + 0.35, 0.6, z + d / 2 - 0.35, 0.12, 0.02, 0.12, "#5c6a66");
      seeds.push({ x, z: z + d / 2 + 1, way: 2, count: legs });
      seeds.push({ x, z: z - d / 2 - 1, way: 6, count: legs });
    } else if (kind < 0.62) {
      const r = pick(0.7, 1.15);
      const h = pick(1.3, 2.6);
      if (!isFree(x, z, r * 2 + 1.2, r * 2 + 1.2)) continue;
      reserve(x, z, r * 2 + 0.4, r * 2 + 0.4);
      cans.add(x, h / 2, z, r * 2, h, r * 2);
      lids.add(x, h + 0.02, z, r * 1.8, 0.06, r * 1.8);
    } else if (kind < 0.78) {
      if (!isFree(x, z, 3, 3)) continue;
      reserve(x, z, 2.2, 2.2);
      coils.add(x, 0.8, z, 1.9, 1.6, 1.9);
      outline(x, z, 2.5, 2.5);
    } else {
      const across = roll() > 0.5;
      const count = Math.floor(pick(4, 11));
      const w = across ? count * 0.5 + 0.4 : 1.2;
      const d = across ? 1.2 : count * 0.5 + 0.4;
      if (!isFree(x, z, w + 1, d + 1)) continue;
      reserve(x, z, w, d);
      bodies.add(x, 0.3, z, w, 0.6, d);
      for (let i = 0; i < count; i++) {
        const o = (i - (count - 1) / 2) * 0.5;
        for (const s of [-0.25, 0.25]) {
          pins.add(x + (across ? o : s), 0.9, z + (across ? s : o), 0.13, 1.4, 0.13);
        }
      }
    }
  }
  for (let n = 0; n < 2400; n++) {
    const [px, pz] = place();
    const x = snap(px);
    const z = snap(pz);
    const across = roll() > 0.5;
    if (!isFree(x, z, across ? 1.6 : 1, across ? 1 : 1.6)) continue;
    reserve(x, z, across ? 1 : 0.4, across ? 0.4 : 1);
    if (roll() < 0.07) {
      const color = ["#ff4a3a", "#ffb443", "#eafff5", "#4aa8ff"][Math.floor(roll() * 4)];
      lamps.add(x, 0.14, z, 0.34, 0.2, 0.34, color);
      continue;
    }
    const target = roll() > 0.5 ? bodies : tans;
    const s = across ? ([0.62, 0.4] as const) : ([0.4, 0.62] as const);
    target.add(x, 0.15, z, s[0], 0.28, s[1]);
    for (const side of [-0.4, 0.4]) {
      metal.add(
        x + (across ? side : 0),
        0.15,
        z + (across ? 0 : side),
        across ? 0.2 : 0.42,
        0.3,
        across ? 0.42 : 0.2,
      );
    }
  }

  // Lines find their own way over the free cells, in bundles, with 45 degree turns.
  const lines = new Lines();
  function bundle(x: number, z: number, way: number, count: number) {
    const across = WAYS[(way + 2) % 8] as Point;
    let heading = way;
    const turns = new Map<number, number>();
    const length = Math.floor(pick(12, 90));
    for (let step = Math.floor(pick(3, 14)); step < length; step += Math.floor(pick(6, 26))) {
      const turn = heading === way ? (roll() > 0.5 ? 1 : -1) : way - heading;
      heading += turn;
      turns.set(step, heading);
    }
    for (let n = 0; n < count; n++) {
      const offset = n - Math.floor(count / 2);
      let [a = 0, b = 0] = cell(x, z);
      a += across[0] * offset;
      b += across[1] * offset;
      if (isTaken(a, b)) continue;
      let direction = way;
      const path: Point[] = [[left + a * CELL, back + b * CELL]];
      let steps = 0;
      for (; steps < length; steps++) {
        direction = turns.get(steps) ?? direction;
        const [da, db] = WAYS[(direction + 8) % 8] as Point;
        if (isTaken(a + da, b + db)) break;
        // Two diagonal lines must not cross.
        if (da && db && isTaken(a + da, b) && isTaken(a, b + db)) break;
        a += da;
        b += db;
        taken[b * columns + a] = 2;
        const point: Point = [left + a * CELL, back + b * CELL];
        if (turns.has(steps + 1) || path.length === 1) path.push(point);
        else path[path.length - 1] = point;
      }
      if (steps < 3) continue;
      lines.add(path, 0.17, roll(), 0.012);
      for (const [px, pz] of [path[0], path.at(-1)] as Point[]) {
        vias.add(px, 0.02, pz, 0.4, 0.04, 0.4);
        holes.add(px, 0.03, pz, 0.17, 0.04, 0.17);
      }
    }
  }
  for (const [x, z, width, depth] of parts) {
    for (const [sx, sz, way] of [
      [0, 1, 2],
      [0, -1, 6],
      [1, 0, 0],
      [-1, 0, 4],
    ] as const) {
      const side = sx ? depth : width;
      for (let o = -side / 2 + 3; o < side / 2 - 2; o += 5) {
        bundle(
          x + sx * (width / 2 + 0.6) + (sx ? 0 : o),
          z + sz * (depth / 2 + 0.6) + (sz ? 0 : o),
          way,
          7,
        );
      }
    }
  }
  for (const { x, z, way, count } of seeds) bundle(x, z, way, count);
  for (let n = 0; n < 520; n++) {
    const [x, z] = place();
    bundle(x, z, Math.floor(roll() * 4) * 2, Math.floor(pick(2, 9)));
  }

  // The line that the visitor follows.
  const main = new Lines();
  for (const n of [-2, -1, 0, 1, 2]) main.add(beside(route, n * 0.62), 0.3, (n + 2) / 5, 0.035);

  group.add(
    lines.build(lineMaterial(false)),
    main.build(lineMaterial(true)),
    silk.build(materials.white),
    ...[bodies, tans, metal, pins, cans, lids, coils, lamps, vias, holes].map((many) =>
      many.build(),
    ),
  );
  return group;
}
