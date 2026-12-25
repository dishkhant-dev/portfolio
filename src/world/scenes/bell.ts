import { Group, TorusGeometry } from "three";
import { add, ball, box, group as cluster, dice, drum, lathe, light, paint } from "../shapes";
import { type Model, mix } from "./scene";

/** The bell that rings when a new share starts to trade. */
export function createBell(): Model {
  const group = new Group();
  const wood = paint("#ff9b57");
  const gold = paint("#ffd94a", 0.1);
  const white = paint("#ffffff");
  add(group, box, paint("#0a13d8"), [90, 0.2, 60], [0, -0.1, 0]);
  add(group, box, wood, [6.6, 0.5, 3], [0, 0.25, 0]);
  add(group, box, white, [5.6, 0.3, 2.2], [0, 0.6, 0]);
  for (const x of [-2.7, 2.7]) add(group, box, wood, [0.42, 6.4, 0.6], [x, 3.6, 0]);
  add(group, box, wood, [6.6, 0.5, 0.8], [0, 6.9, 0]);
  const bell = cluster(group, 0, 6.6, 0);
  add(bell, new TorusGeometry(0.3, 0.1, 8, 20), white, [1, 1, 1], [0, -0.25, 0]);
  add(
    bell,
    lathe(
      [
        [0, 0],
        [0.55, -0.05],
        [0.95, -0.4],
        [1.15, -1.1],
        [1.35, -2.1],
        [1.75, -2.8],
        [2.1, -3.15],
        [2.05, -3.35],
        [1.8, -3.3],
        [1.2, -2.2],
        [0, -0.5],
      ].reverse() as [number, number][],
      40,
    ),
    gold,
    [1, 1, 1],
    [0, -0.5, 0],
  );
  for (const [size, y] of [
    [1.16, -1.55],
    [1.74, -3.25],
  ] as const)
    add(
      bell,
      new TorusGeometry(size, 0.06, 6, 40),
      paint("#ff9b57"),
      [1, 1, 1],
      [0, y, 0],
      [Math.PI / 2, 0, 0],
    );
  const tongue = cluster(bell, 0, -0.8, 0);
  add(tongue, drum, white, [0.08, 2.6, 0.08], [0, -1.3, 0]);
  add(tongue, ball, paint("#ff7a6b"), [0.42, 0.42, 0.42], [0, -2.8, 0]);
  // Rings of sound and paper confetti
  const rings = Array.from({ length: 4 }, () => {
    const ring = add(
      group,
      new TorusGeometry(1, 0.025, 6, 64),
      light("#7df3ff"),
      [1, 1, 1],
      [0, 3.6, 0],
    );
    ring.castShadow = false;
    return ring;
  });
  const random = dice(21);
  const colors = ["#ff7a6b", "#4dff88", "#7df3ff", "#ffffff"].map((color) => light(color));
  const confetti = Array.from({ length: 70 }, (_, i) => {
    const mesh = add(group, box, colors[i % 4] ?? white, [0.22, 0.05, 0.34], [0, 0, 0]);
    mesh.castShadow = false;
    return { mesh, x: mix(-9, 9, random()), z: mix(-5, 4, random()), at: random(), spin: random() };
  });
  return {
    group,
    update({ t, seconds, x }) {
      const swing = Math.sin(seconds * 2.7);
      bell.rotation.z = swing * 0.36;
      tongue.rotation.z = Math.sin(seconds * 2.7 - 0.8) * 0.3;
      rings.forEach((ring, i) => {
        const age = ((seconds * 2.7) / Math.PI / 2 + i / rings.length) % 1;
        ring.scale.setScalar(2 + age * 7);
        ring.visible = age < 0.9;
      });
      for (const { mesh, x: side, z, at, spin } of confetti) {
        const fall = (seconds * (0.07 + spin * 0.06) + at) % 1;
        mesh.position.set(side + Math.sin(seconds + spin * 9) * 0.4, 9.5 - fall * 9.4, z);
        mesh.rotation.set(seconds * (1 + spin), spin * 6 + seconds, 0);
      }
      return {
        target: [0, 3.9, 0],
        size: [8.6, 8.2],
        yaw: mix(-0.7, 0.55, t) + x * 0.1,
        pitch: mix(0.02, 0.3, t),
      };
    },
  };
}
