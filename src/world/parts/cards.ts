import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ScreenName } from "@/content/projects";
import { dice } from "../layout";
import { glowing, materials, picture, type } from "../materials";
import { calendar, candles, chess, music, type Screen, terminal } from "./screens";

/** Circuit boards come in many colours, so each project has its own. */
const LOOKS: Record<ScreenName, { screen: Screen; board: string; light: string }> = {
  chess: { screen: chess, board: "#a3241c", light: "#ff6a4a" },
  music: { screen: music, board: "#5b1a86", light: "#ff4fa0" },
  calendar: { screen: calendar, board: "#1440c4", light: "#6aa2ff" },
  candles: { screen: candles, board: "#dfe6e2", light: "#3dffb0" },
  terminal: { screen: terminal, board: "#1a1f26", light: "#ffc04a" },
};

const WIDE = 832;
const TALL = 512;

/** A card in a slot, with a screen that shows the project at work. */
export function createCard(family: string, name: string, kind: ScreenName) {
  const { screen, board, light } = LOOKS[kind];
  const pale = kind === "candles";
  const group = new Group();
  const box = new BoxGeometry(1, 1, 1);
  const add = (
    material: MeshStandardMaterial | MeshBasicMaterial,
    size: [number, number, number],
    at: [number, number, number],
  ) => {
    const mesh = new Mesh(box, material);
    mesh.scale.set(...size);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  add(materials.plastic, [20, 1.3, 1.8], [-0.5, 0.65, 0]);
  const plate = new Mesh(
    new RoundedBoxGeometry(21, 12, 0.4, 2, 0.16),
    new MeshStandardMaterial({ color: board, roughness: 0.34, metalness: 0.1 }),
  );
  plate.position.y = 7.6;
  plate.castShadow = plate.receiveShadow = true;
  group.add(plate);
  // The steel bracket that screws a card to the case.
  add(materials.steel, [0.3, 13.6, 2.6], [-10.7, 7.1, 0.6]);
  add(materials.steel, [1.6, 0.3, 2.6], [-11.4, 13.9, 0.6]);

  const matrix = new Matrix4();
  const fingers = new InstancedMesh(box, materials.gold, 44);
  for (let i = 0; i < 44; i++) {
    matrix.makeScale(0.28, 1.1, 0.46).setPosition(-8.9 + i * 0.4 + (i > 8 ? 0.4 : 0), 1.7, 0);
    fingers.setMatrixAt(i, matrix);
  }
  group.add(fingers);

  // The screen.
  add(materials.plastic, [14.1, 9, 0.5], [-2.7, 8.15, 0.35]);
  const canvas = document.createElement("canvas");
  canvas.width = WIDE;
  canvas.height = TALL;
  const pen = canvas.getContext("2d");
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const glass = new MeshBasicMaterial({ map });
  const face = new Mesh(new PlaneGeometry(13.5, 8.31), glass);
  face.position.set(-2.7, 8.15, 0.61);
  group.add(face);

  // Printed on the card: its name, and a frame around each part.
  const ink = pale ? "#17322b" : "#ffffff";
  const label = new Mesh(
    new PlaneGeometry(21, 12),
    new MeshStandardMaterial({
      transparent: true,
      depthWrite: false,
      roughness: 0.6,
      map: picture(1680, 960, (p, _, h) => {
        p.fillStyle = ink;
        type(p, family, name, 78, h - 84, 74, { weight: 800, fit: 1000 });
        p.strokeStyle = ink;
        p.lineWidth = 3;
        p.strokeRect(1290, 70, 330, 300);
        p.strokeRect(1290, 410, 330, 420);
      }),
    }),
  );
  label.position.set(0, 7.6, 0.215);
  group.add(label);

  // The parts beside the screen.
  const cones: Mesh[] = [];
  if (kind === "music") {
    for (const [y, r] of [
      [10.85, 1.5],
      [5.85, 2],
    ] as const) {
      const ring = new Mesh(new CylinderGeometry(r, r, 0.7, 48), materials.dark);
      const cone = new Mesh(
        new CylinderGeometry(r * 0.86, r * 0.3, 0.55, 48, 1, false),
        materials.black,
      );
      const cap = new Mesh(new CylinderGeometry(r * 0.3, r * 0.36, 0.3, 32), materials.gold);
      ring.rotation.x = cone.rotation.x = cap.rotation.x = Math.PI / 2;
      ring.position.set(7.7, y, 0.45);
      cone.position.set(7.7, y, 0.62);
      cap.position.z = 0;
      cap.rotation.x = 0;
      cap.position.y = 0.34;
      cone.add(cap);
      ring.castShadow = true;
      cones.push(cone);
      group.add(ring, cone);
    }
  } else {
    add(materials.chip, [3, 2.7, 0.5], [7.7, 10.85, 0.42]);
    add(materials.steel, [2.2, 1.9, 0.08], [7.7, 10.85, 0.71]);
    for (let i = 0; i < 7; i++) add(materials.dark, [3.4, 0.24, 1.5], [7.7, 4.1 + i * 0.6, 0.9]);
  }
  const roll = dice(name.length * 91 + 5);
  const small = new InstancedMesh(box, materials.tan, 46);
  for (let i = 0; i < 46; i++) {
    matrix.makeScale(0.34, 0.2, 0.2).setPosition(-9.6 + roll() * 19, i % 2 ? 13.2 : 12.86, 0.28);
    small.setMatrixAt(i, matrix);
  }
  group.add(small);
  const strip = glowing(light, 1);
  const base = strip.color.clone();
  add(strip, [20.6, 0.26, 0.5], [0, 13.75, 0]).castShadow = false;

  let drawn = -1;
  return {
    group,
    light,
    /** `near` is 1 when the visitor stands in front of the card. */
    update(near: number, seconds: number, power: number) {
      strip.color.copy(base).multiplyScalar(power * (0.7 + near * 1.5));
      glass.color.setScalar(power * (0.45 + near * 0.6));
      const beat = Math.abs(Math.sin(seconds * 3.4)) ** 4;
      for (const cone of cones) cone.position.z = 0.55 + beat * 0.22 * near;
      // Only the card in front of the visitor plays, 24 times a second.
      const frame = Math.floor(seconds * 24);
      if (pen && (drawn < 0 || (near > 0.05 && frame !== drawn))) {
        drawn = frame;
        screen(pen, WIDE, TALL, near > 0.05 ? seconds : 8, family);
        map.needsUpdate = true;
      }
    },
  };
}
