import { ExtrudeGeometry, Group, TorusGeometry, Vector3 } from "three";
import { add, box, group as cluster, drum, outline, paint } from "../shapes";
import type { Label } from "../text-mode";
import { type Model, mix } from "./scene";

const HALF: [number, number][] = [
  [0.45, 0],
  [1.1, -0.18],
  [2, -1.1],
  [1.45, -1.62],
  [1.08, -1.25],
  [1.08, -3.3],
];

/** A clothes rail. One shirt for each small project, and free hangers for the next ones. */
export function createShirts(names: string[]): Model {
  const group = new Group();
  const white = paint("#ffffff");
  const steel = paint("#c9ced8");
  const spare = paint("#5f69f5");
  add(group, box, paint("#0a13d8"), [90, 0.2, 60], [0, -0.1, 0]);
  const count = Math.max(3, names.length + 1);
  const gap = 4.3;
  const wide = count * gap;
  add(group, drum, steel, [0.12, wide + 0.6, 0.12], [0, 5.9, 0], [0, 0, Math.PI / 2]);
  for (const side of [-1, 1]) {
    add(group, drum, steel, [0.12, 5.9, 0.12], [side * (wide / 2 + 0.2), 2.95, 0]);
    add(group, box, steel, [0.3, 0.2, 2.6], [side * (wide / 2 + 0.2), 0.1, 0]);
  }
  const shape = outline([
    ...HALF,
    ...[...HALF].reverse().map(([x, y]): [number, number] => [-x, y]),
  ]);
  const cloth = new ExtrudeGeometry(shape, {
    depth: 0.4,
    bevelEnabled: true,
    bevelSize: 0.08,
    bevelThickness: 0.1,
    bevelSegments: 2,
  });
  cloth.translate(0, 0, -0.2);
  const hook = new TorusGeometry(0.26, 0.05, 6, 16, Math.PI * 1.3);
  const labels: Label[] = [];
  const colors = ["#ff7a6b", "#4dff88", "#7df3ff"];
  const hangers = Array.from({ length: count }, (_, i) => {
    const name = names[i];
    const hanger = cluster(group, (i - (count - 1) / 2) * gap, 5.9, 0);
    add(hanger, hook, steel, [1, 1, 1], [0, 0, 0], [0, 0, -0.5]);
    for (const side of [-1, 1])
      add(
        hanger,
        drum,
        name ? steel : white,
        [0.06, 1.35, 0.06],
        [side * 0.58, -0.62, 0],
        [0, 0, side * 1.15],
      );
    add(hanger, box, name ? steel : white, [2.3, 0.09, 0.09], [0, -0.9, 0]);
    if (name) {
      add(hanger, cloth, paint(colors[i % colors.length] ?? "#fff"), [1, 1, 1], [0, -0.55, 0]);
      add(hanger, box, white, [1.5, 0.5, 0.05], [0, -2.1, 0.33]);
    } else {
      for (const side of [-1, 1]) add(hanger, box, spare, [0.08, 2.6, 0.08], [side, -2.3, 0]);
      add(hanger, box, spare, [2, 0.08, 0.08], [0, -3.6, 0]);
    }
    const at = new Vector3();
    labels.push({ text: name ?? "next one", at, ink: name ? 7 : 0 });
    return { hanger, at, phase: i * 1.3 };
  });
  return {
    group,
    labels,
    update({ t, seconds, x }) {
      for (const { hanger, at, phase } of hangers) {
        hanger.rotation.set(
          Math.sin(seconds * 1.1 + phase) * 0.07,
          Math.sin(seconds * 0.6 + phase) * 0.35,
          0,
        );
        at.set(hanger.position.x, 3.8, 0.4);
      }
      return {
        target: [0, 3.3, 0],
        size: [wide + 1.2, 7],
        yaw: mix(-0.5, 0.4, t) + x * 0.1,
        pitch: mix(0.08, 0.26, t),
      };
    },
  };
}
