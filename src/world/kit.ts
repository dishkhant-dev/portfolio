export type Block = {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  rx: number;
  ry: number;
  rz: number;
  color: string;
  /** Which part of the model this is. Each model gives it its own meaning. */
  tag: number;
  /** Brighter above 0, darker below. */
  glow: number;
};

export type Model = {
  blocks: Block[];
  /** The page colour while this model is shown. */
  ground: string;
  /** The coloured light from behind. */
  light: string;
  yaw: number;
  pitch: number;
  /** Moves a finished model. `out` starts as a copy of the block. */
  live?: (block: Block, seconds: number, out: Block) => void;
};

type Options = Partial<Omit<Block, "x" | "y" | "z" | "color">> & { size?: number };

export class Kit {
  blocks: Block[] = [];

  add(x: number, y: number, z: number, color: string, options: Options = {}) {
    const { size = 0.94, ...rest } = options;
    this.blocks.push({
      x,
      y,
      z,
      color,
      sx: size,
      sy: size,
      sz: size,
      rx: 0,
      ry: 0,
      rz: 0,
      tag: 0,
      glow: 0,
      ...rest,
    });
  }

  /** Adds solid cells, but leaves out the ones nobody can see from outside. */
  solid(
    cells: Map<string, string>,
    move: { x?: number; y?: number; z?: number; tag?: number; unit?: number } = {},
  ) {
    const { unit = 1 } = move;
    for (const [key, color] of cells) {
      const [x = 0, y = 0, z = 0] = key.split(",").map(Number);
      const inside = [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, 0],
        [0, -1, 0],
        [0, 0, 1],
        [0, 0, -1],
      ].every(([a = 0, b = 0, c = 0]) => cells.has(`${x + a},${y + b},${z + c}`));
      if (!inside) {
        this.add(
          x * unit + (move.x ?? 0),
          (y + 0.5) * unit + (move.y ?? 0),
          z * unit + (move.z ?? 0),
          color,
          { tag: move.tag ?? 0, size: unit * 0.97 },
        );
      }
    }
  }
}

/** Always the same "random" numbers, so a model looks the same on every visit. */
export function dice(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

type Point = [number, number];

function within(outline: Point[], x: number, y: number) {
  let inside = false;
  outline.forEach(([x1, y1], i) => {
    const [x2, y2] = outline.at(i - 1) as Point;
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside;
  });
  return inside;
}

/** Turns a flat outline (0 to 100 both ways) into a rounded solid that is thickest in the middle. */
export function puff(
  outline: Point[],
  rows: number,
  thickness: number,
  paint: (x: number, y: number, z: number) => string,
) {
  const filled = (x: number, y: number) =>
    within(outline, ((x + 0.5) / rows) * 100, ((y + 0.5) / rows) * 100);
  const cells = new Map<string, string>();
  const half = Math.round(rows / 2);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < rows * 1.2; x++) {
      if (!filled(x, y)) continue;
      let edge = 1;
      while (
        edge < 6 &&
        filled(x + edge, y) &&
        filled(x - edge, y) &&
        filled(x, y + edge) &&
        filled(x, y - edge)
      ) {
        edge++;
      }
      const depth = Math.min(thickness, Math.round(Math.sqrt(edge) * 1.7) - 1);
      for (let z = -depth; z <= depth; z++) cells.set(`${x - half},${y},${z}`, paint(x, y, z));
    }
  }
  return cells;
}

/** A round solid. `radii` gives its radius at each level, from the bottom. */
export function lathe(radii: number[], color: string) {
  const cells = new Map<string, string>();
  radii.forEach((radius, y) => {
    const reach = Math.ceil(radius);
    for (let x = -reach; x <= reach; x++) {
      for (let z = -reach; z <= reach; z++) {
        if (Math.hypot(x, z) <= radius) cells.set(`${x},${y},${z}`, color);
      }
    }
  });
  return cells;
}
