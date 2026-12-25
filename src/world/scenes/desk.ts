import {
  InstancedMesh as Bars,
  CapsuleGeometry,
  CylinderGeometry,
  Group,
  type InstancedMesh,
  Matrix4,
  TorusGeometry,
} from "three";
import { add, ball, box, group as cluster, dice, drum, light, paint } from "../shapes";
import { type Model, mix } from "./scene";

const ROWS = 11;

/** A developer at a desk, late in the evening. */
export function createDesk(): Model {
  const group = new Group();
  const wood = paint("#ff9b57");
  const dark = paint("#5b62d8");
  const white = paint("#ffffff");
  const skin = paint("#ffb68a");
  const shirt = paint("#4dff88");
  const hair = paint("#2c2f7c");

  add(group, box, paint("#0a13d8"), [34, 0.2, 30], [0, -0.1, 0]);
  add(group, box, wood, [9, 0.3, 4], [0, 3, 0]);
  for (const [x, z] of [
    [-4.2, -1.7],
    [4.2, -1.7],
    [-4.2, 1.7],
    [4.2, 1.7],
  ] as const)
    add(group, box, wood, [0.3, 3, 0.3], [x, 1.5, z]);

  // The screen, with code that writes itself.
  add(group, box, dark, [4.9, 3, 0.25], [-0.6, 5.35, -1.1]);
  add(group, box, light("#0a0f7a"), [4.6, 2.7, 0.06], [-0.6, 5.35, -0.95]);
  add(group, box, dark, [0.4, 1, 0.3], [-0.6, 3.6, -1.2]);
  add(group, box, dark, [1.8, 0.12, 1], [-0.6, 3.2, -1.1]);
  const random = dice(5);
  const code: InstancedMesh[] = ["#ffe95c", "#7df3ff", "#ffffff"].map((color) => {
    const bars = new Bars(box, light(color), ROWS);
    bars.frustumCulled = false;
    group.add(bars);
    return bars;
  });
  const lines = Array.from({ length: 40 }, () => ({
    indent: Math.floor(random() * 4) * 0.28,
    parts: [mix(0.4, 1.2, random()), mix(0.3, 1.2, random()), random() < 0.5 ? 0 : 0.7] as const,
  }));

  add(group, box, white, [2.6, 0.12, 0.85], [-0.6, 3.22, 0.75]);
  add(group, ball, white, [0.2, 0.12, 0.3], [1.25, 3.22, 0.8]);
  const mug = add(group, drum, paint("#ff7a6b"), [0.32, 0.7, 0.32], [2.9, 3.5, 0.2]);
  add(mug, new TorusGeometry(0.6, 0.16, 8, 16), mug.material as never, [1, 0.6, 1], [1.1, 0, 0]);
  const steam = Array.from({ length: 5 }, () =>
    add(group, ball, light("#e6ebff"), [0.1, 0.1, 0.1], [2.9, 4, 0.2]),
  );
  for (const puff of steam) puff.castShadow = false;
  // Lamp and books
  add(group, drum, dark, [0.5, 0.12, 0.5], [3.7, 3.2, -1]);
  add(group, drum, dark, [0.07, 2.4, 0.07], [3.7, 4.4, -1]);
  add(
    group,
    new CylinderGeometry(0.3, 0.85, 0.8, 24),
    paint("#ffe95c", 0.5),
    [1, 1, 1],
    [3.4, 5.6, -0.9],
  );
  ["#ff7a6b", "#7df3ff", "#ffe95c"].forEach((color, i) => {
    add(group, box, paint(color), [1.3, 0.28, 0.9], [-3.7, 3.3 + i * 0.29, -0.7], [0, 0.15 * i, 0]);
  });

  // The developer sits with their back to us and types.
  const person = cluster(group, -0.6, 0, 2.7);
  add(person, new CapsuleGeometry(0.85, 1.2, 6, 20), shirt, [1, 1, 0.7], [0, 3.3, 0]);
  const head = cluster(person, 0, 5.35, 0);
  add(head, ball, skin, [0.62, 0.72, 0.64], [0, 0, 0]);
  add(head, ball, hair, [0.68, 0.7, 0.66], [0, 0.17, 0.12]);
  const band = add(
    head,
    new TorusGeometry(0.76, 0.09, 10, 24, Math.PI),
    white,
    [1, 1, 1],
    [0, 0.05, 0],
  );
  band.scale.y = 1.15;
  for (const side of [-1, 1])
    add(head, drum, paint("#ff7a6b"), [0.27, 0.2, 0.27], [side * 0.76, 0, 0], [0, 0, Math.PI / 2]);
  const limb = new CapsuleGeometry(0.22, 1, 4, 10);
  const arms = [-1, 1].map((side) => {
    add(person, limb, shirt, [1, 1, 1], [side * 0.98, 3.6, -0.35], [0.7, 0, side * 0.15]);
    return add(person, limb, skin, [0.8, 1, 0.8], [side * 0.8, 3.45, -1.25], [1.45, 0, 0]);
  });
  // Chair
  add(group, box, dark, [2.4, 0.3, 2], [-0.6, 1.9, 2.8]);
  add(group, box, dark, [2.1, 1.7, 0.25], [-0.6, 3, 3.7], [0.08, 0, 0]);
  add(group, drum, dark, [0.14, 1.7, 0.14], [-0.6, 1, 2.8]);
  add(group, drum, dark, [1.1, 0.16, 1.1], [-0.6, 0.15, 2.8]);

  const place = new Matrix4();
  return {
    group,
    update({ t, seconds, x }) {
      const written = seconds * 1.6;
      const start = Math.floor(written);
      for (let row = 0; row < ROWS; row++) {
        const line = lines[(start + row) % lines.length];
        if (!line) continue;
        const typing = row === ROWS - 1 ? written % 1 : 1;
        let left = -2.75 + line.indent;
        line.parts.forEach((part, k) => {
          const wide = Math.max(0.001, part * typing);
          place.makeScale(wide, 0.11, 0.05);
          place.setPosition(left + wide / 2, 6.45 - row * 0.22, -0.9);
          code[k]?.setMatrixAt(row, place);
          left += part + 0.14;
        });
      }
      for (const bars of code) bars.instanceMatrix.needsUpdate = true;
      arms.forEach((arm, i) => {
        arm.position.y = 3.45 + Math.abs(Math.sin(seconds * 9 + i * 1.7)) * 0.07;
      });
      head.rotation.set(Math.sin(seconds * 1.6) * 0.06, Math.sin(seconds * 0.5) * 0.22, 0);
      steam.forEach((puff, i) => {
        const up = (seconds * 0.35 + i / steam.length) % 1;
        puff.position.set(2.9 + Math.sin(up * 7 + i) * 0.14, 4 + up * 1.7, 0.2);
        puff.scale.setScalar(0.05 + Math.sin(up * Math.PI) * 0.12);
      });
      return {
        target: [0, 4.1, 0.4],
        size: [10.5, 6.6],
        yaw: mix(0.95, -0.75, t) + x * 0.12,
        pitch: mix(0.42, 0.22, t),
      };
    },
  };
}
