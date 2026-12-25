const UNIT = 25;
const CENTER = 246;
const TOP = 398;

/** Turns a point in space into a point on the drawing, seen from above at an angle. */
export function at(x: number, y: number, z = 0): [number, number] {
  return [CENTER + (x - y) * 0.866 * UNIT, TOP + (x + y) * 0.5 * UNIT - z * UNIT];
}

const points = (...list: [number, number][]) =>
  list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

type Spot = { x: number; y: number; z: number };

/** A box with a lit top and two darker sides. */
export function Box({
  x,
  y,
  z,
  w,
  d,
  h,
  lit = false,
}: Spot & { w: number; d: number; h: number; lit?: boolean }) {
  const top = z + h;
  return (
    <g className={lit ? "box lit" : "box"}>
      <polygon
        className="left"
        points={points(
          at(x, y + d, top),
          at(x + w, y + d, top),
          at(x + w, y + d, z),
          at(x, y + d, z),
        )}
      />
      <polygon
        className="right"
        points={points(
          at(x + w, y, top),
          at(x + w, y + d, top),
          at(x + w, y + d, z),
          at(x + w, y, z),
        )}
      />
      <polygon
        className="top"
        points={points(at(x, y, top), at(x + w, y, top), at(x + w, y + d, top), at(x, y + d, top))}
      />
    </g>
  );
}

/** The usual sign for a database: a short round drum. */
export function Drum({ x, y, z, r, h }: Spot & { r: number; h: number }) {
  const [cx, bottom] = at(x, y, z);
  const rx = r * 1.2247 * UNIT;
  const ry = r * Math.SQRT1_2 * UNIT;
  const top = bottom - h * UNIT;
  const band = (level: number) =>
    `M${cx - rx} ${bottom - h * UNIT * level}a${rx} ${ry} 0 0 0 ${2 * rx} 0`;
  return (
    <g className="box">
      <path
        className="left"
        d={`M${cx - rx} ${top}V${bottom}a${rx} ${ry} 0 0 0 ${2 * rx} 0V${top}Z`}
      />
      <path className="wire" d={band(0.33) + band(0.66)} />
      <ellipse className="top" cx={cx} cy={top} rx={rx} ry={ry} />
    </g>
  );
}

/** Lines printed on a plate, such as the tracks on a circuit board. */
export function Wire({ z, path }: { z: number; path: [number, number][] }) {
  return <polyline className="wire" points={points(...path.map(([x, y]) => at(x, y, z)))} />;
}
