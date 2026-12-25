import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GOLD, glowing, materials, picture, print, type } from "../materials";
import { signals } from "../signals";
import { silicon } from "./processor";

const box = new BoxGeometry(1, 1, 1);

function block(
  group: Group,
  material: MeshStandardMaterial | MeshBasicMaterial,
  size: [number, number, number],
  at: [number, number, number],
) {
  const mesh = new Mesh(box, material);
  mesh.scale.set(...size);
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

/** Small sticks that lie flat, for small projects. The empty places wait for the next ones. */
export function createSmall(family: string, names: string[]) {
  const group = new Group();
  const lamps: { material: MeshBasicMaterial; free: boolean }[] = [];
  for (let i = 0; i < Math.max(3, names.length + 1); i++) {
    const name = names[i];
    const z = -3.9 + i * 4;
    block(group, materials.plastic, [1.4, 0.9, 3.4], [-7.4, 0.45, z]);
    const lamp = glowing(name ? "#59ffb0" : GOLD, 1);
    block(group, lamp, [0.3, 0.12, 0.3], [7.4, 0.12, z - 1.2]).castShadow = false;
    lamps.push({ material: lamp, free: !name });
    if (!name) {
      const free = print(13.4, 3.3, (pen, w, h) => {
        pen.strokeStyle = pen.fillStyle = "#e9fff3";
        pen.lineWidth = 5;
        pen.setLineDash([22, 16]);
        pen.strokeRect(6, 6, w - 12, h - 12);
        type(pen, family, "Next project", w / 2, h * 0.65, h * 0.4, { align: "center" });
      });
      free.position.set(0.3, 0.03, z);
      group.add(free);
      continue;
    }
    block(
      group,
      new MeshStandardMaterial({ color: "#11181c", roughness: 0.4 }),
      [13.6, 0.22, 3.2],
      [0.1, 0.62, z],
    );
    block(group, materials.gold, [1, 0.26, 3], [-6.4, 0.62, z]);
    for (const x of [-3.4, 1, 4.6])
      block(group, materials.chip, [x === 4.6 ? 2 : 3.6, 0.3, 2.5], [x, 0.86, z]);
    const text = print(
      12.4,
      2.6,
      (pen, w, h) => {
        pen.fillStyle = "#fff";
        pen.fillRect(0, h * 0.1, w * 0.78, h * 0.8);
        pen.fillStyle = "#c23a17";
        type(pen, family, name, w * 0.04, h * 0.66, h * 0.52, { weight: 800, fit: w * 0.7 });
      },
      60,
    );
    text.position.set(0.8, 1.03, z);
    group.add(text);
    const screw = new Mesh(new CylinderGeometry(0.5, 0.5, 0.9, 20), materials.steel);
    screw.position.set(7, 0.45, z);
    group.add(screw);
  }
  return {
    group,
    update(seconds: number, power: number) {
      for (const [i, { material, free }] of lamps.entries()) {
        const on = free ? Math.max(0, Math.sin(seconds * 3 + i)) : 1;
        material.color.set(free ? GOLD : "#59ffb0").multiplyScalar(power * on * 3 + 0.03);
      }
    },
  };
}

export type Can = { name: string; years: string };

/** Power for the processor comes from here: one capacitor for each job. */
export function createPower(family: string, jobs: Can[]) {
  const group = new Group();
  const rings: MeshBasicMaterial[] = [];
  const spread = Math.min(8.4, 20 / Math.max(1, jobs.length));
  // The newest job stands on the right and is the biggest.
  jobs.forEach(({ name, years }, i) => {
    const r = i === 0 ? 3.5 : 2.7;
    const h = i === 0 ? 8.4 : 6;
    const x = ((jobs.length - 1) / 2 - i) * spread;
    const sleeve = picture(1400, Math.round((1400 * h) / (Math.PI * 2 * r)), (pen, w, hh) => {
      pen.fillStyle = i % 2 ? "#0f2b52" : "#141414";
      pen.fillRect(0, 0, w, hh);
      pen.fillStyle = "#e7b45c";
      pen.fillRect(w * 0.86, 0, w * 0.07, hh);
      // Printed twice, so it can be read from every side.
      for (const start of [0.03, 0.45]) {
        pen.fillStyle = "#ffffff";
        const words = name.split(" ");
        words.slice(0, 2).forEach((word, n) => {
          type(pen, family, word, w * start, hh * (0.32 + n * 0.17), hh * 0.17, {
            weight: 800,
            fit: w * 0.3,
          });
        });
        pen.fillStyle = "#e7b45c";
        type(pen, family, years, w * start, hh * 0.72, hh * 0.085, {
          weight: 600,
          fit: w * 0.3,
          style: "normal",
        });
      }
    });
    sleeve.wrapS = RepeatWrapping;
    sleeve.offset.x = 0.115;
    const side = new MeshStandardMaterial({ map: sleeve, roughness: 0.34 });
    const can = new Mesh(new CylinderGeometry(r, r, h, 64, 1), [
      side,
      materials.steel,
      materials.steel,
    ]);
    can.position.set(x, h / 2 + 0.4, 0);
    can.castShadow = can.receiveShadow = true;
    const rim = new Mesh(new TorusGeometry(r - 0.12, 0.16, 12, 64), materials.black);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, h + 0.4, 0);
    group.add(can, rim);
    // The cross that every big capacitor has on its top.
    for (const turn of [Math.PI / 4, -Math.PI / 4]) {
      const cut = block(group, materials.dark, [r * 1.5, 0.05, 0.1], [x, h + 0.42, 0]);
      cut.rotation.y = turn;
    }
    const glow = new MeshBasicMaterial();
    const ring = new Mesh(new TorusGeometry(r + 0.42, 0.13, 10, 72), glow);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 0.2, 0);
    rings.push(glow);
    group.add(ring);
  });
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 3.5;
    block(group, materials.dark, [2.7, 2.4, 2.7], [x, 1.2, -5.2]);
    block(group, materials.steel, [1.7, 0.06, 1.7], [x, 2.43, -5.2]);
  }
  return {
    group,
    update(seconds: number, power: number) {
      rings.forEach((material, i) => {
        // The job that I have now keeps charging.
        const strength = i === 0 ? 2.4 + Math.sin(seconds * 3) * 1.4 : 0.9;
        material.color.set(i === 0 ? "#6dffb8" : GOLD).multiplyScalar(power * strength + 0.02);
      });
    },
  };
}

/** Read-only memory: the first thing that was ever loaded. */
export function createRom(family: string, label: string) {
  const group = new Group();
  const body = new Mesh(
    new RoundedBoxGeometry(11, 1.3, 5, 2, 0.12),
    new MeshStandardMaterial({ color: "#7d6f86", roughness: 0.7 }),
  );
  body.position.y = 1.45;
  body.castShadow = body.receiveShadow = true;
  group.add(body);
  block(group, materials.plastic, [11.6, 0.8, 5.8], [0, 0.4, 0]);
  for (let i = 0; i < 10; i++) {
    for (const side of [-1, 1]) {
      block(group, materials.gold, [0.44, 0.9, 0.18], [(i - 4.5) * 1.08, 1.05, side * 2.6]);
      block(group, materials.gold, [0.44, 0.16, 0.5], [(i - 4.5) * 1.08, 1.5, side * 2.45]);
    }
  }
  // The round window that shows the silicon, on chips from the 1980s.
  const chip = silicon(1985, 2.6, 2.6);
  const window = new Mesh(new CylinderGeometry(1.5, 1.5, 0.06, 48), materials.dark);
  window.position.set(-3.1, 2.11, 0);
  const die = new Mesh(new BoxGeometry(1.9, 0.04, 1.9), chip);
  die.position.set(-3.1, 2.15, 0);
  const rim = new Mesh(new TorusGeometry(1.5, 0.12, 12, 48), materials.gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(-3.1, 2.12, 0);
  const text = print(
    6.2,
    2.9,
    (pen, w, h) => {
      pen.fillStyle = "#fbfaf2";
      pen.fillRect(0, 0, w, h);
      pen.fillStyle = "#1c1c22";
      type(pen, family, label, w * 0.06, h * 0.46, h * 0.32, { weight: 800, fit: w * 0.88 });
      type(pen, family, "Read-only memory", w * 0.06, h * 0.78, h * 0.18, {
        weight: 500,
        fit: w * 0.88,
        style: "normal",
      });
    },
    90,
  );
  text.position.set(1.9, 2.12, 0);
  group.add(window, die, rim, text);
  return {
    group,
    update(seconds: number, power: number) {
      chip.emissiveIntensity = power * (0.7 + Math.sin(seconds * 2.6) * 0.5);
    },
  };
}

/** The network port. A message leaves through this cable. */
export function createPort() {
  const group = new Group();
  const shell = new MeshStandardMaterial({ color: "#bcc6cb", roughness: 0.32, metalness: 1 });
  const lamps: MeshBasicMaterial[] = [];
  for (const [i, x] of [-3.9, 3.9].entries()) {
    // Four walls around a dark hole that looks away from the board.
    block(group, shell, [6.8, 0.4, 6.4], [x, 5.6, 0]);
    block(group, shell, [6.8, 0.6, 6.4], [x, 0.3, 0]);
    block(group, shell, [0.5, 5.4, 6.4], [x - 3.2, 2.9, 0]);
    block(group, shell, [0.5, 5.4, 6.4], [x + 3.2, 2.9, 0]);
    block(group, materials.plastic, [6, 5, 0.6], [x, 3, 1.4]);
    for (let n = 0; n < 8; n++) {
      const pin = block(group, materials.gold, [0.22, 0.14, 2.6], [x - 1.75 + n * 0.5, 4.5, -0.6]);
      pin.rotation.x = 0.35;
    }
    for (const side of [-2.3, 2.3]) {
      const lamp = glowing(side < 0 ? "#6dffb8" : GOLD, 1);
      block(group, lamp, [1, 0.6, 0.2], [x + side, 0.75, -3.25]).castShadow = false;
      if (i === 0) lamps.push(lamp);
      else lamp.color.setScalar(0.04);
    }
  }
  const plug = new MeshStandardMaterial({ color: "#f3f6f2", roughness: 0.28 });
  block(group, plug, [4.4, 3.4, 5], [-3.9, 2.95, -4.2]);
  block(group, materials.gold, [3.6, 0.2, 2], [-3.9, 4.7, -3.9]);
  const path = new CatmullRomCurve3([
    new Vector3(-3.9, 2.9, -6),
    new Vector3(-3.9, 2.9, -11),
    new Vector3(-6, 1, -19),
    new Vector3(-20, -3, -32),
    new Vector3(-30, -8, -62),
    new Vector3(-10, -16, -110),
  ]);
  const cable = new Mesh(
    new TubeGeometry(path, 90, 0.95, 14),
    new MeshStandardMaterial({ color: "#ff8f2e", roughness: 0.42 }),
  );
  cable.castShadow = true;
  group.add(cable);
  const packets = Array.from({ length: 16 }, () => {
    const packet = new Mesh(new SphereGeometry(1.35, 16, 12), glowing("#ffe2ae", 5));
    packet.visible = false;
    group.add(packet);
    return packet;
  });
  return {
    group,
    update(seconds: number, power: number) {
      const since = (performance.now() - signals.sentAt) / 1000;
      const busy = since < 3;
      lamps.forEach((lamp, i) => {
        const on =
          i === 0 ? 1 : Math.sin(seconds * (busy ? 60 : 17)) * Math.sin(seconds * 7.3) > 0 ? 1 : 0;
        lamp.color.set(i === 0 ? "#6dffb8" : GOLD).multiplyScalar(power * on * 3.4 + 0.04);
      });
      packets.forEach((packet, i) => {
        const along = busy ? (since - i * 0.09) / 1.5 : -1;
        packet.visible = along > 0 && along < 1;
        if (packet.visible) path.getPoint(along * along, packet.position);
      });
    },
  };
}
