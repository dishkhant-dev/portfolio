import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { dice } from "../layout";
import { GOLD, glowing, materials, picture, print, type } from "../materials";

/** What you see when you look at bare silicon: tiny blocks that shine in many colours. */
export function silicon(seed: number, width: number, depth: number) {
  const draw = (glow: boolean) =>
    picture(width * 80, depth * 80, (pen, w, h) => {
      const roll = dice(seed);
      pen.fillStyle = glow ? "#000" : "#22303c";
      pen.fillRect(0, 0, w, h);
      const split = (x: number, y: number, a: number, b: number, level: number) => {
        if (level > 0 && (a > 26 || b > 26)) {
          const share = 0.3 + roll() * 0.4;
          if (a > b) {
            split(x, y, a * share, b, level - 1);
            split(x + a * share, y, a * (1 - share), b, level - 1);
          } else {
            split(x, y, a, b * share, level - 1);
            split(x, y + b * share, a, b * (1 - share), level - 1);
          }
          return;
        }
        const hue = 150 + roll() * 190;
        const bright = 34 + roll() * 34;
        const strong = roll();
        pen.fillStyle = glow
          ? `hsl(${30 + roll() * 16} 100% ${strong > 0.7 ? 52 : 6}%)`
          : `hsl(${hue} ${50 + roll() * 30}% ${bright}%)`;
        pen.fillRect(x + 1.5, y + 1.5, a - 3, b - 3);
        // Rows of memory cells.
        pen.fillStyle = glow ? "rgb(0 0 0 / 0.7)" : "rgb(10 20 30 / 0.3)";
        const step = 3 + Math.floor(roll() * 5);
        const upright = roll() > 0.5;
        for (let i = 3; i < (upright ? a : b) - 3; i += step) {
          if (upright) pen.fillRect(x + i, y + 2, 1.2, b - 4);
          else pen.fillRect(x + 2, y + i, a - 4, 1.2);
        }
      };
      split(0, 0, w, h, 9);
    });
  return new MeshPhysicalMaterial({
    map: draw(false),
    emissiveMap: draw(true),
    emissive: "#ffb45c",
    emissiveIntensity: 0,
    roughness: 0.2,
    metalness: 0.65,
    iridescence: 1,
    iridescenceIOR: 1.6,
    iridescenceThicknessMinimum: 120,
    iridescenceThicknessMaximum: 420,
  });
}

/** The processor is me. Its lid carries my name, and it opens on four cores. */
export function createProcessor(
  family: string,
  name: string,
  lines: string[],
  strengths: string[],
) {
  const group = new Group();
  const box = new BoxGeometry(1, 1, 1);
  const add = (
    material: MeshStandardMaterial,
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

  // The frame that holds it, with a steel bar on each side.
  add(materials.plastic, [28, 0.7, 20], [0, 0.35, 0]);
  add(materials.steel, [28.4, 0.34, 1], [0, 0.85, 9.7]);
  add(materials.steel, [28.4, 0.34, 1], [0, 0.85, -9.7]);
  add(materials.steel, [1, 0.34, 20], [-13.8, 0.85, 0]);
  add(materials.steel, [1, 0.34, 20], [13.8, 0.85, 0]);
  // Light around the frame.
  const frame = glowing("#ffb347", 0);
  for (const [w, d, x, z] of [
    [30, 0.22, 0, 10.75],
    [30, 0.22, 0, -10.75],
    [0.22, 21.7, -14.9, 0],
    [0.22, 21.7, 14.9, 0],
  ] as const) {
    const strip = new Mesh(box, frame);
    strip.scale.set(w, 0.16, d);
    strip.position.set(x, 0.1, z);
    group.add(strip);
  }
  const screw = new CylinderGeometry(0.62, 0.62, 0.5, 6);
  for (const x of [-13.8, 13.8]) {
    for (const z of [-9.7, 9.7]) {
      const mesh = new Mesh(screw, materials.gold);
      mesh.position.set(x, 1.15, z);
      mesh.castShadow = true;
      group.add(mesh);
    }
  }
  const lower = new MeshStandardMaterial({ color: "#0c3b2c", roughness: 0.4 });
  add(lower, [24.4, 0.5, 16.8], [0, 0.95, 0]);

  // Gold contacts around the edge.
  const contacts: Matrix4[] = [];
  const contact = (x: number, z: number, w: number, d: number) =>
    contacts.push(new Matrix4().makeScale(w, 0.06, d).setPosition(x, 1.22, z));
  for (let x = -11.4; x <= 11.41; x += 0.6) for (const z of [-7.85, 7.85]) contact(x, z, 0.34, 0.6);
  for (let z = -6.6; z <= 6.61; z += 0.6) {
    for (const x of [-11.75, 11.75]) contact(x, z, 0.6, 0.34);
  }
  const pads = new InstancedMesh(box, materials.gold, contacts.length);
  contacts.forEach((matrix, i) => {
    pads.setMatrixAt(i, matrix);
  });
  pads.receiveShadow = true;
  group.add(pads);

  // Four cores around the middle.
  const cores = strengths.slice(0, 4).map((label, i) => {
    const x = i % 2 ? 5.9 : -5.9;
    const z = i < 2 ? -3.5 : 3.5;
    const chip = new Mesh(
      new RoundedBoxGeometry(6.6, 0.34, 3.9, 1, 0.05),
      silicon(11 + i, 6.6, 3.9),
    );
    chip.position.set(x, 1.4, z);
    chip.castShadow = true;
    const text = print(
      7.4,
      1.1,
      (pen, w, h) => {
        pen.fillStyle = "#f2fff8";
        type(pen, family, label, w / 2, h * 0.78, h * 0.86, { fit: w * 0.96, align: "center" });
      },
      72,
    );
    text.position.set(x, 1.24, z + (i < 2 ? -2.75 : 2.75));
    group.add(chip, text);
    return chip.material;
  });
  const middle = new Mesh(new RoundedBoxGeometry(3.4, 0.34, 9.4, 1, 0.05), silicon(5, 3.4, 9.4));
  middle.position.set(0, 1.4, 0);
  middle.castShadow = true;
  group.add(middle);
  cores.push(middle.material);

  // The metal lid, with the name etched into it.
  const lid = new Group();
  const base = new Mesh(new RoundedBoxGeometry(22.8, 0.5, 15.2, 3, 0.2), materials.steel);
  base.position.y = 1.5;
  const upper = new Mesh(new RoundedBoxGeometry(20.8, 0.9, 13.2, 4, 0.28), materials.steel);
  upper.position.y = 1.95;
  const etch = (pen: CanvasRenderingContext2D, w: number, h: number, ink: string) => {
    pen.fillStyle = ink;
    const [one = "", two = ""] = name.toUpperCase().split(" ");
    const wide = w * 0.9;
    type(pen, family, one, w * 0.05, h * 0.335, h * 0.38, { weight: 800, fit: wide * 0.82 });
    type(pen, family, two, w * 0.05, h * 0.655, h * 0.38, { weight: 800, fit: wide });
    lines.forEach((line, i) => {
      type(pen, family, line, w * 0.053, h * (0.765 + i * 0.077), h * 0.056, {
        weight: 500,
        fit: wide * 0.78,
      });
    });
    // The small square code that every real one has.
    const roll = dice(404);
    const size = h * 0.0125;
    for (let a = 0; a < 14; a++) {
      for (let b = 0; b < 14; b++) {
        if (a === 0 || b === 13 || roll() > 0.52) {
          pen.fillRect(w * 0.865 + a * size, h * 0.755 + b * size, size * 1.03, size * 1.03);
        }
      }
    }
  };
  const brushed = (
    pen: CanvasRenderingContext2D,
    w: number,
    h: number,
    low: number,
    high: number,
  ) => {
    const roll = dice(77);
    for (let y = 0; y < h; y++) {
      const shade = low + roll() * (high - low);
      pen.fillStyle = `rgb(${shade} ${shade} ${shade})`;
      pen.fillRect(0, y, w, 1);
    }
  };
  const face = new Mesh(
    new PlaneGeometry(20.2, 12.6),
    new MeshStandardMaterial({
      metalness: 1,
      roughness: 1,
      map: picture(2020, 1260, (pen, w, h) => {
        brushed(pen, w, h, 196, 214);
        etch(pen, w, h, "#20282b");
      }),
      roughnessMap: picture(
        2020,
        1260,
        (pen, w, h) => {
          brushed(pen, w, h, 62, 96);
          etch(pen, w, h, "#e0e0e0");
        },
        false,
      ),
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  face.rotation.x = -Math.PI / 2;
  face.position.y = 2.404;
  face.receiveShadow = true;
  // A gold triangle shows where pin 1 is, as on a real one.
  const corner = new Mesh(new CylinderGeometry(0.62, 0.62, 0.05, 3), materials.gold);
  corner.position.set(-11.6, 1.24, 7.7);
  for (const mesh of [base, upper]) mesh.castShadow = mesh.receiveShadow = true;
  lid.add(base, upper, face);
  group.add(lid, corner);

  return {
    group,
    update(open: number, seconds: number, power: number) {
      lid.position.set(open * 5, open * 15 + Math.sin(seconds * 0.9) * 0.25 * open, open * -13);
      lid.rotation.set(open * 0.62, open * -0.3, open * 0.12);
      frame.color.set("#ffa63a").multiplyScalar(power * (2.1 + Math.sin(seconds * 2.4) * 0.7));
      cores.forEach((material, i) => {
        material.emissiveIntensity =
          power * open * (0.75 + 0.55 * Math.sin(seconds * 2.2 + i * 1.7));
      });
    },
    accent: GOLD,
  };
}
