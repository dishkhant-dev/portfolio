import {
  BoxGeometry,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
} from "three";
import { materials, picture, type } from "../materials";
import { signals } from "../signals";

export type SkillGroup = { name: string; skills: { name: string; level: number }[] };

const LIGHTS = 10;
const COLORS = ["#ffb040", "#35d6ff", "#ff5a78", "#8dff6a", "#c58bff"];

/** One memory stick for each group of skills, and one chip for each skill. */
export function createMemory(family: string, groups: SkillGroup[]) {
  const group = new Group();
  const box = new BoxGeometry(1, 1, 1);
  const matrix = new Matrix4();
  let first = 0;
  const sticks = groups.map(({ name, skills }, index) => {
    const stick = new Group();
    const z = -index * 4.2;
    const socket = new Mesh(box, materials.plastic);
    socket.scale.set(25, 1.3, 1.5);
    socket.position.set(0, 0.65, z);
    socket.castShadow = true;
    group.add(socket);
    for (const x of [-12.2, 12.2]) {
      const clip = new Mesh(box, materials.white);
      clip.scale.set(0.9, 3, 1.1);
      clip.position.set(x, 1.5, z);
      clip.castShadow = true;
      group.add(clip);
    }

    const board = new Mesh(box, new MeshStandardMaterial({ color: "#10171b", roughness: 0.4 }));
    board.scale.set(22.6, 7.6, 0.34);
    board.position.y = 4.7;
    board.castShadow = board.receiveShadow = true;
    stick.add(board);

    const fingers = new InstancedMesh(box, materials.gold, 56);
    for (let i = 0; i < 56; i++) {
      matrix
        .makeScale(0.27, 1, 0.4)
        .setPosition((i - 27.5) * 0.385 + (i > 30 ? 0.3 : -0.1), 1.4, 0);
      fingers.setMatrixAt(i, matrix);
    }
    stick.add(fingers);

    const pitch = 22 / skills.length;
    const size = Math.min(3.1, pitch - 0.5);
    const place = (i: number) => (i - (skills.length - 1) / 2) * pitch;
    skills.forEach((_, i) => {
      const chip = new Mesh(box, materials.chip);
      chip.scale.set(size, 3.5, 0.36);
      chip.position.set(place(i), 4.15, 0.34);
      chip.castShadow = chip.receiveShadow = true;
      stick.add(chip);
    });

    // Everything printed on this stick is one picture in front of the chips.
    const text = new Mesh(
      new PlaneGeometry(22.6, 7.6),
      new MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: picture(2260, 760, (pen, w, h) => {
          pen.fillStyle = "#f3f7f4";
          type(pen, family, name, w * 0.015, h * 0.105, 62, { weight: 700 });
          skills.forEach((skill, i) => {
            const x = w / 2 + place(i) * 100;
            pen.fillStyle = "#ffffff";
            type(pen, family, skill.name, x, h * 0.59, 74, {
              fit: size * 88,
              align: "center",
              style: "normal",
            });
            type(pen, family, String(skill.level), x, h * 0.755, 96, {
              weight: 700,
              align: "center",
            });
          });
        }),
      }),
    );
    text.position.set(0, 4.7, 0.535);
    stick.add(text);

    // Lights above each chip: ten for 100.
    const lights = new InstancedMesh(box, new MeshBasicMaterial(), skills.length * LIGHTS);
    skills.forEach((_, i) => {
      for (let n = 0; n < LIGHTS; n++) {
        matrix
          .makeScale((size / LIGHTS) * 0.62, 0.42, 0.2)
          .setPosition(place(i) + ((n - (LIGHTS - 1) / 2) * size) / LIGHTS, 6.62, 0.24);
        lights.setMatrixAt(i * LIGHTS + n, matrix);
        lights.setColorAt(i * LIGHTS + n, new Color());
      }
    });
    stick.add(lights);
    const bar = new Mesh(box, new MeshBasicMaterial());
    bar.scale.set(22.6, 0.5, 0.75);
    bar.position.y = 8.7;
    stick.add(bar);
    stick.position.z = z;
    group.add(stick);
    const start = first;
    first += skills.length;
    return {
      stick,
      skills,
      lights,
      bar: bar.material,
      start,
      color: new Color(COLORS[index % COLORS.length]),
      z,
      lift: 0,
    };
  });

  const color = new Color();
  return {
    group,
    /** `active` is the stick that the visitor reads about. */
    update(active: number, seconds: number, step: number, power: number) {
      const wanted = sticks.findIndex(
        ({ start, skills }) => signals.skill >= start && signals.skill < start + skills.length,
      );
      const current = wanted >= 0 ? wanted : active;
      sticks.forEach((item, index) => {
        const goal = index === current ? (index === 0 ? 1.4 : 7.6) : 0;
        item.lift += (goal - item.lift) * (1 - Math.exp(-step * 6));
        item.stick.position.y = item.lift;
        const bright = power * (index === current ? 1 : 0.35);
        item.bar.color
          .copy(item.color)
          .multiplyScalar(0.06 + bright * (1.5 + Math.sin(seconds * 2 + index) * 0.3));
        item.skills.forEach(({ level }, i) => {
          const chosen = signals.skill === item.start + i;
          const quiet = signals.skill >= 0 && !chosen;
          for (let n = 0; n < LIGHTS; n++) {
            const on = Math.min(1, Math.max(0, level / LIGHTS - n));
            const run = Math.max(0, 1 - Math.abs(((seconds * 14) % 34) - n - i * 2) / 2);
            const strength = on * bright * (quiet ? 0.12 : chosen ? 3 : 1.1 + run);
            color.copy(item.color).multiplyScalar(strength).addScalar(0.02);
            item.lights.setColorAt(i * LIGHTS + n, color);
          }
        });
        if (item.lights.instanceColor) item.lights.instanceColor.needsUpdate = true;
      });
    },
  };
}
