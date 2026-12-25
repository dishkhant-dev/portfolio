import { ConeGeometry, ExtrudeGeometry, Group, Mesh, MeshLambertMaterial } from "three";
import { add, ball, group as cluster, dice, land, outline, paint } from "../shapes";
import { type Model, mix } from "./scene";

const LONG = 60;

/** An eagle over the mountains: always moving up. */
export function createEagle(): Model {
  const group = new Group();
  const random = dice(3);
  const waves = Array.from({ length: 5 }, (_, i) => ({
    x: mix(0.12, 0.42, random()) * (1 + i * 0.45),
    // Whole waves over the length, so that the land repeats without a seam.
    z: ((2 * Math.PI) / LONG) * Math.round(mix(2, 5, random()) * (1 + i * 0.6)),
    a: random() * 6,
    high: 2.1 / (1 + i * 0.75),
  }));
  const height = (x: number, z: number) => {
    let y = 0;
    for (const wave of waves)
      y += (1 - Math.abs(Math.sin(x * wave.x + wave.a + Math.sin(z * wave.z)))) * wave.high;
    return y * Math.min(1, 0.35 + Math.abs(x) * 0.06) - 9.5;
  };
  const rock = new MeshLambertMaterial({ color: "#2f3cff", flatShading: true });
  const terrain = land(80, LONG, 54, 40, height);
  const lands = [0, 1].map((i) => {
    const mesh = new Mesh(terrain, rock);
    mesh.receiveShadow = true;
    mesh.position.z = -i * LONG;
    group.add(mesh);
    return mesh;
  });

  const bird = cluster(group);
  const brown = paint("#ff9b57");
  const tip = paint("#ffcf70");
  const white = paint("#ffffff");
  const yellow = paint("#ffe95c");
  add(bird, ball, brown, [0.62, 0.55, 1.7], [0, 0, 0]);
  add(bird, ball, white, [0.46, 0.44, 0.62], [0, 0.18, -1.75]);
  add(
    bird,
    new ConeGeometry(0.2, 0.7, 10),
    yellow,
    [1, 1, 1],
    [0, 0.08, -2.45],
    [-Math.PI / 2 - 0.25, 0, 0],
  );
  for (const side of [-1, 1])
    add(bird, ball, paint("#1b2070"), [0.08, 0.09, 0.09], [side * 0.36, 0.3, -2]);
  const solid = { depth: 0.12, bevelEnabled: false };
  const tail = new ExtrudeGeometry(
    outline([
      [-0.3, 0],
      [0.3, 0],
      [0.95, 1.7],
      [0.45, 1.95],
      [0, 2.05],
      [-0.45, 1.95],
      [-0.95, 1.7],
    ]),
    solid,
  );
  add(bird, tail, white, [1, 1, 1], [0, 0.05, 1.2], [Math.PI / 2, 0, 0]);
  const inner = new ExtrudeGeometry(
    outline([
      [0, -0.95],
      [2.5, -1.25],
      [2.5, 1.15],
      [1.2, 1.3],
      [0, 0.85],
    ]),
    solid,
  );
  const feathers: [number, number][] = [
    [0, -1.25],
    [1.4, -1.0],
    [3.3, 0.1],
  ];
  for (let i = 0; i < 5; i++) {
    feathers.push([3.15 - i * 0.62, 0.95 + i * 0.12], [2.75 - i * 0.62, 0.45 + i * 0.1]);
  }
  feathers.push([0, 1.15]);
  const outer = new ExtrudeGeometry(outline(feathers), solid);
  const wings = [1, -1].map((side) => {
    const near = cluster(bird, side * 0.4, 0.18, -0.25);
    near.scale.x = side;
    add(near, inner, brown, [1, 1, 1], [0, 0, 0], [Math.PI / 2, 0, 0]);
    const far = cluster(near, 2.5, 0, 0);
    add(far, outer, tip, [1, 1, 1], [0, 0, 0], [Math.PI / 2, 0, 0]);
    return { near, far, side };
  });
  return {
    group,
    update({ t, seconds, x }) {
      lands.forEach((mesh, i) => {
        mesh.position.z = ((seconds * 5 + i * LONG) % (LONG * 2)) - LONG * 1.1;
      });
      // A few beats, then a long glide.
      const phase = seconds * 4.4;
      const power = mix(0.16, 1, Math.max(0, Math.sin(seconds * 0.62)) ** 0.5);
      const beat = Math.sin(phase) * power;
      for (const { near, far, side } of wings) {
        near.rotation.z = side * (0.12 + beat * 0.55);
        far.rotation.z = -0.1 + Math.sin(phase - 0.9) * power * 0.55;
      }
      bird.position.set(0, 0.6 - beat * 0.3, 0);
      bird.rotation.set(
        0.05,
        Math.sin(seconds * 0.4) * 0.12,
        Math.sin(seconds * 0.4) * 0.22 - x * 0.15,
      );
      return {
        target: [0, 0, 0],
        size: [10.6, 6],
        yaw: mix(2.2, 3.7, t),
        pitch: mix(0.42, 0.8, t),
      };
    },
  };
}
