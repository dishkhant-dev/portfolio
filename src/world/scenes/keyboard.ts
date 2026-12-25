import { Group, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { add, box, paint } from "../shapes";
import { signals } from "../signals";
import type { Label } from "../text-mode";
import { type Model, mix } from "./scene";

export type SkillGroup = { name: string; skills: { name: string; level: number }[] };

const COLORS = ["#ffe95c", "#7df3ff", "#ff9387"];

/** A keyboard with one key for each skill. The chosen key goes down. */
export function createKeyboard(groups: SkillGroup[]): Model {
  const group = new Group();
  const columns = Math.max(...groups.map(({ skills }) => skills.length));
  const wide = 3.1;
  const deep = 3;
  const cap = new RoundedBoxGeometry(2.7, 1.2, 2.55, 3, 0.26);
  add(
    group,
    box,
    paint("#4a54ea"),
    [columns * wide + 1, 0.9, groups.length * deep + 1],
    [0, -0.3, 0],
  );
  add(group, box, paint("#0a13d8"), [90, 0.2, 60], [0, -0.9, 0]);
  const labels: Label[] = [];
  const keys = groups.flatMap(({ skills }, row) =>
    skills.map(({ name, level }, column) => {
      const color = COLORS[row % COLORS.length] ?? "#fff";
      const material = paint(color, 0.05);
      const x = (column - (columns - 1) / 2) * wide;
      const z = (row - (groups.length - 1) / 2) * deep;
      const mesh = add(group, cap, material, [1, 1, 1], [x, 0.8, z]);
      const at = new Vector3(x, 1.4, z);
      labels.push(
        { text: innerWidth < 900 ? "" : ` ${name} `, at, ink: 7, paper: 3 },
        { text: ` ${level} `, at, below: 1, ink: 7, paper: 3 },
      );
      return { mesh, material, at, down: 0, row, column };
    }),
  );
  let typed = -1;
  return {
    group,
    labels,
    update({ t, seconds, step, x }) {
      // When nobody chooses a key, the keyboard types by itself.
      const beat = Math.floor(seconds * 2.2);
      typed = signals.skill >= 0 ? signals.skill : (beat * 7 + (beat % 5) * 3) % keys.length;
      const held = signals.skill >= 0 || (seconds * 2.2) % 1 < 0.45;
      keys.forEach((key, i) => {
        const goal = i === typed && held ? 1 : 0;
        key.down += (goal - key.down) * Math.min(1, step * 18);
        const swell = Math.sin(seconds * 1.4 - key.column * 0.7 - key.row * 0.5) * 0.09;
        key.mesh.position.y = 0.85 + swell - key.down * 0.62;
        key.at.y = key.mesh.position.y + 0.56;
        key.material.emissiveIntensity = 0.05 + key.down * 0.7;
      });
      return {
        target: [0, 0.3, 0],
        size: [columns * wide + 2.6, 11.5],
        yaw: mix(-0.24, 0.24, t) + x * 0.06,
        pitch: mix(0.82, 1.08, t),
      };
    },
  };
}
