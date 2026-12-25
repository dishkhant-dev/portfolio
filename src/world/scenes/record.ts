import { Group, InstancedMesh, Matrix4, TorusGeometry } from "three";
import { add, box, group as cluster, drum, paint } from "../shapes";
import { type Model, mix } from "./scene";

const BARS = 44;

/** A record player with the sound of the song standing behind it. */
export function createRecord(): Model {
  const group = new Group();
  const pink = paint("#ff7ad9");
  const white = paint("#ffffff");
  add(group, box, paint("#0a13d8"), [90, 0.2, 60], [0, -0.9, 0]);
  add(group, box, pink, [8.6, 1.1, 6.8], [0, -0.2, 0]);
  add(group, box, white, [8.6, 0.12, 6.8], [0, 0.4, 0]);
  const plate = cluster(group, -0.9, 0.62, 0);
  add(plate, drum, paint("#6f78ff"), [3.05, 0.14, 3.05], [0, -0.08, 0]);
  const black = paint("#171b5c");
  add(plate, drum, black, [2.9, 0.12, 2.9], [0, 0.05, 0]);
  const groove = paint("#4a52c8");
  for (const size of [1.35, 1.75, 2.15, 2.55])
    add(
      plate,
      new TorusGeometry(size, 0.035, 6, 48),
      groove,
      [1, 1, 1],
      [0, 0.12, 0],
      [Math.PI / 2, 0, 0],
    );
  add(plate, drum, paint("#ffe95c"), [1.05, 0.06, 1.05], [0, 0.14, 0]);
  add(plate, box, paint("#ff7a6b"), [0.9, 0.03, 0.3], [0.45, 0.18, 0]);
  add(plate, drum, white, [0.12, 0.3, 0.12], [0, 0.2, 0]);
  // Marks that make the turning easy to see.
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    add(
      plate,
      box,
      paint("#aab2ff"),
      [1.5, 0.02, 0.09],
      [Math.cos(a) * 2, 0.13, -Math.sin(a) * 2],
      [0, a, 0],
    );
  }
  const arm = cluster(group, 3.3, 0.9, -2.2);
  add(arm, drum, white, [0.55, 0.7, 0.55], [0, -0.1, 0]);
  add(arm, box, white, [0.18, 0.16, 4.2], [0, 0.32, 2]);
  add(arm, box, paint("#ff7a6b"), [0.42, 0.34, 0.8], [0, 0.18, 4.1]);
  for (const z of [1.6, 2.6]) add(group, drum, paint("#4dff88"), [0.32, 0.3, 0.32], [3.4, 0.6, z]);

  const bars = new InstancedMesh(box, paint("#7df3ff", 0.15), BARS);
  bars.frustumCulled = false;
  group.add(bars);
  const place = new Matrix4();
  return {
    group,
    update({ t, seconds, x }) {
      plate.rotation.y = -seconds * 1.9;
      arm.rotation.y = -0.5 - 0.1 * Math.sin(seconds * 0.12);
      const beat = Math.max(0, Math.sin(seconds * 5.2)) ** 6;
      for (let i = 0; i < BARS; i++) {
        const a = i / BARS;
        const loud =
          Math.abs(Math.sin(seconds * 2.3 + i * 0.63) * Math.sin(seconds * 1.1 + i * 0.21)) * 2.6 +
          beat * (1 - Math.abs(a - 0.5) * 2) * 1.8 +
          0.25;
        const angle = Math.PI * (1.08 - a * 1.16);
        place.makeRotationY(angle);
        place.scale({ x: 0.32, y: loud, z: 0.32 } as never);
        place.setPosition(Math.cos(angle) * 7.4, loud / 2 - 0.8, -Math.sin(angle) * 5.8);
        bars.setMatrixAt(i, place);
      }
      bars.instanceMatrix.needsUpdate = true;
      return {
        target: [0, 0.7, -0.4],
        size: [11, 6.6],
        yaw: mix(0.55, -0.5, t) + x * 0.08,
        pitch: mix(0.46, 0.8, t),
      };
    },
  };
}
