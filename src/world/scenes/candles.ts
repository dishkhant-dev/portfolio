import { CatmullRomCurve3, Group, Mesh, TubeGeometry, Vector3 } from "three";
import { add, ball, box, dice, light, paint } from "../shapes";
import { type Model, mix } from "./scene";

const COUNT = 46;

/** A street of price candles. The prices are made up. */
export function createCandles(): Model {
  const group = new Group();
  const up = paint("#4dff88", 0.12);
  const down = paint("#ff6a5c", 0.12);
  add(group, box, paint("#0a13d8"), [140, 0.2, 90], [0, -0.1, 0]);
  const line = paint("#5661f2");
  for (let i = 0; i < 12; i++) add(group, box, line, [140, 0.03, 0.1], [0, 0.02, i * 3 - 17]);
  const random = dice(9);
  let price = 3;
  const closes: number[] = [];
  const places: Vector3[] = [];
  for (let i = 0; i < COUNT; i++) {
    const open = price;
    price = Math.max(
      1.2,
      open + (random() - 0.44) * 1.5 + Math.sin(i * 0.42) * 0.42 + (i > 30 ? 0.18 : 0),
    );
    const low = Math.min(open, price);
    const high = Math.max(open, price);
    const x = (i - COUNT / 2) * 1.05;
    const z = Math.sin(i * 0.16) * 2.4;
    const color = price >= open ? up : down;
    add(group, box, color, [0.74, Math.max(0.16, high - low), 0.74], [x, (low + high) / 2, z]);
    const top = high + random() * 0.8;
    const bottom = Math.max(0.2, low - random() * 0.8);
    add(group, box, color, [0.13, top - bottom, 0.13], [x, (top + bottom) / 2, z]);
    // Volume on the ground
    const size = 0.3 + random() * 1.1;
    add(group, box, paint("#7f89ff"), [0.74, size, 0.5], [x, size / 2, z + 3.2]);
    closes.push(price);
    const recent = closes.slice(-7);
    places.push(new Vector3(x, recent.reduce((a, b) => a + b, 0) / recent.length, z + 0.62));
  }
  const curve = new CatmullRomCurve3(places);
  const average = new Mesh(new TubeGeometry(curve, 160, 0.1, 6), light("#ffe95c"));
  group.add(average);
  const runner = add(group, ball, light("#ffffff"), [0.34, 0.34, 0.34], [0, 0, 0]);
  const spot = new Vector3();
  return {
    group,
    update({ t, seconds, x }) {
      const at = mix(0.18, 0.78, t);
      curve.getPointAt((seconds * 0.07) % 1, spot);
      runner.position.copy(spot);
      curve.getPointAt(at, spot);
      return {
        target: [spot.x, spot.y * 0.55 + 1.6, 0],
        size: [15, 9],
        yaw: mix(-0.85, 0.35, t) + x * 0.08,
        pitch: mix(0.2, 0.34, t),
      };
    },
  };
}
