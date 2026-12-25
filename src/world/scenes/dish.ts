import { ConeGeometry, Group, TorusGeometry } from "three";
import { add, ball, box, group as cluster, dice, drum, lathe, light, paint } from "../shapes";
import { signals } from "../signals";
import { type Model, mix } from "./scene";

const WAVES = 6;

/** A dish that sends waves into the sky. A sent message makes them race. */
export function createDish(): Model {
  const group = new Group();
  const white = paint("#ffffff");
  const steel = paint("#aab2ff");
  const red = paint("#ff7a6b");
  add(group, box, paint("#0a13d8"), [120, 0.2, 80], [0, -0.1, 0]);
  add(group, new ConeGeometry(2.3, 2.8, 4), steel, [1, 1, 1], [0, 1.4, 0], [0, Math.PI / 4, 0]);
  add(group, drum, red, [0.75, 0.7, 0.75], [0, 2.9, 0]);
  add(group, box, paint("#ffe95c"), [2, 1.6, 1.8], [4.2, 0.8, 0.6]);
  add(group, box, paint("#1b2070"), [0.6, 1, 0.1], [4.2, 0.6, 1.55]);
  const neck = cluster(group, 0, 3.3, 0);
  const head = cluster(neck, 0, 0.6, 0);
  const curve = Array.from({ length: 11 }, (_, i): [number, number] => {
    const r = (i / 10) * 3.3;
    return [r, r * r * 0.13];
  });
  const bowl = lathe(
    [...curve, ...curve.map(([r, y]): [number, number] => [r, y - 0.14]).reverse()],
    40,
  );
  add(head, bowl, white, [1, 1, 1], [0, 0, 0]);
  add(head, new TorusGeometry(3.3, 0.09, 6, 48), red, [1, 1, 1], [0, 1.42, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    add(
      head,
      drum,
      steel,
      [0.06, 3, 0.06],
      [Math.cos(a) * 1, 2.1, Math.sin(a) * 1],
      [Math.sin(a) * -0.72, 0, Math.cos(a) * 0.72],
    );
  }
  add(head, ball, red, [0.34, 0.34, 0.34], [0, 3.15, 0]);
  const waves = Array.from({ length: WAVES }, () => {
    const ring = add(
      head,
      new TorusGeometry(1, 0.03, 6, 56),
      light("#7df3ff"),
      [1, 1, 1],
      [0, 0, 0],
      [Math.PI / 2, 0, 0],
    );
    ring.castShadow = false;
    return ring;
  });
  const random = dice(77);
  const star = light("#ffffff");
  for (let i = 0; i < 60; i++) {
    const size = mix(0.05, 0.16, random());
    add(
      group,
      ball,
      star,
      [size, size, size],
      [mix(-32, 32, random()), mix(5, 24, random()), mix(-26, -14, random())],
    ).castShadow = false;
  }
  let run = 0;
  return {
    group,
    update({ t, seconds, step, x }) {
      const sent = Math.max(0, 1 - (performance.now() - signals.sentAt) / 5000);
      run += step * (0.22 + sent * 1.6);
      neck.rotation.y = 0.5 + Math.sin(seconds * 0.25) * 0.5 + x * 0.35;
      head.rotation.x = 0.78 + Math.sin(seconds * 0.33) * 0.12;
      waves.forEach((ring, i) => {
        const age = (run + i / WAVES) % 1;
        ring.position.y = 3.4 + age * 13;
        ring.scale.setScalar(0.5 + age * 3.6);
        (ring.material as ReturnType<typeof light>).color.set(sent > 0 ? "#4dff88" : "#7df3ff");
      });
      return {
        target: [0.8, 4.1, 0],
        size: [10.5, 9],
        yaw: mix(-0.5, 0.45, t),
        pitch: mix(0.02, 0.22, t),
      };
    },
  };
}
