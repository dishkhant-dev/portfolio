import { Group } from "three";
import { dice, paint, sign } from "../shapes";
import { type Model, mix } from "./scene";

const SIGNS = ["{", "}", ";", "=>", "()", "</>", "[ ]", "&&", "++", "//", "===", "?", "*", "#"];
const COLORS = ["#7df3ff", "#ff7a6b", "#4dff88", "#ffffff", "#ffe95c"];

/** The name in large letters, with signs from code around it. */
export function createName(lines: string[], family: string, color = "#ffe95c", zoom = true): Model {
  const group = new Group();
  const name = sign(lines, family, 0.34, paint(color, 0.12));
  group.add(name);
  const wide = name.userData.width as number;
  const high = lines.length * 1.16;
  const random = dice(11);
  const around = SIGNS.map((text, i) => {
    const mesh = sign([text], family, 0.3, paint(COLORS[i % COLORS.length] ?? "#fff", 0.1));
    const size = mix(0.45, 0.95, random());
    mesh.scale.setScalar(size);
    const angle = (i / SIGNS.length) * Math.PI * 2;
    const home = {
      x: Math.cos(angle) * wide * mix(0.62, 1.05, random()),
      y: Math.sin(angle) * high * mix(0.72, 1.25, random()),
      z: mix(-4.5, 0.6, random()),
      speed: mix(0.2, 0.6, random()) * (i % 2 ? 1 : -1),
      phase: random() * 7,
    };
    group.add(mesh);
    return { mesh, home };
  });
  return {
    group,
    update({ t: scrolled, seconds, x, y }) {
      const t = zoom ? scrolled : 0;
      name.rotation.set(-0.1 + y * 0.1, -0.22 + x * 0.3 + Math.sin(seconds * 0.4) * 0.1, 0);
      for (const { mesh, home } of around) {
        const drift = seconds * home.speed + home.phase;
        mesh.position.set(
          home.x * (1 + t * 0.6),
          home.y * (1 + t * 0.6) + Math.sin(drift) * 0.2,
          home.z + t * 3,
        );
        mesh.rotation.set(Math.sin(drift * 0.7) * 0.6, drift * 0.8, Math.cos(drift * 0.5) * 0.3);
      }
      return {
        target: [0, 0, 0],
        size: [wide * mix(1.04, 0.7, t), high * mix(1.06, 0.8, t)],
        yaw: t * 0.5,
        pitch: t * 0.2,
      };
    },
  };
}
