import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  Shape,
  SphereGeometry,
  Vector2,
} from "three";

export const box = new BoxGeometry(1, 1, 1);
export const ball = new SphereGeometry(1, 24, 16);
export const drum = new CylinderGeometry(1, 1, 1, 40);

export const paint = (color: string, glow = 0) =>
  new MeshLambertMaterial({ color, emissive: color, emissiveIntensity: glow });
export const light = (color: string) => new MeshBasicMaterial({ color });

/** Adds a simple shape: size first, then place. */
export function add(
  parent: Object3D,
  geometry: BufferGeometry,
  material: Material,
  size: [number, number, number],
  place: [number, number, number],
  turn: [number, number, number] = [0, 0, 0],
) {
  const mesh = new Mesh(geometry, material);
  mesh.scale.set(...size);
  mesh.position.set(...place);
  mesh.rotation.set(...turn);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Numbers that look random and are the same on every visit. */
export function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Turns words into a thick 3D sign that is one unit high per line. */
export function sign(lines: string[], family: string, depth: number, material: Material) {
  const high = 72;
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen) throw new Error("No canvas for the sign");
  const font = `expanded 800 ${high * 1.12}px ${family}`;
  pen.font = font;
  const widths = lines.map((line) => pen.measureText(line).width);
  const wide = Math.ceil(Math.max(...widths)) + 4;
  const line = Math.round(high * 1.16);
  canvas.width = wide;
  canvas.height = line * lines.length + 24;
  pen.font = font;
  pen.fillStyle = "#fff";
  lines.forEach((text, i) => {
    pen.fillText(text, 2, line * i + high);
  });
  const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
  const bars: [x: number, y: number, w: number, h: number][] = [];
  let open = new Map<string, number>();
  for (let y = 0; y < canvas.height; y++) {
    const next = new Map<string, number>();
    let start = -1;
    for (let x = 0; x <= wide; x++) {
      const on = x < wide && (data[(y * wide + x) * 4 + 3] ?? 0) > 127;
      if (on && start < 0) start = x;
      if (!on && start >= 0) {
        const key = `${start} ${x}`;
        const above = open.get(key);
        const bar = above === undefined ? undefined : bars[above];
        if (bar && above !== undefined) {
          bar[3] += 1;
          next.set(key, above);
        } else {
          next.set(key, bars.length);
          bars.push([start, y, x - start, 1]);
        }
        start = -1;
      }
    }
    open = next;
  }
  const mesh = new InstancedMesh(box, material, bars.length);
  const place = new Matrix4();
  const left = wide / 2;
  const top = (line * lines.length - (line - high)) / 2;
  bars.forEach(([x, y, w, h], i) => {
    place.makeScale(w / high, h / high, depth);
    place.setPosition((x + w / 2 - left) / high, (top - y - h / 2) / high, 0);
    mesh.setMatrixAt(i, place);
  });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.width = wide / high;
  return mesh;
}

export const lathe = (points: [number, number][], steps = 28) =>
  new LatheGeometry(
    points.map(([x, y]) => new Vector2(x, y)),
    steps,
  );

export function outline(points: [number, number][]) {
  const shape = new Shape();
  points.forEach(([x, y], i) => {
    if (i) shape.lineTo(x, y);
    else shape.moveTo(x, y);
  });
  shape.closePath();
  return shape;
}

/** A flat ground made of triangles, with a height for each point. */
export function land(
  width: number,
  depth: number,
  across: number,
  along: number,
  height: (x: number, z: number) => number,
) {
  const points: number[] = [];
  const at = (i: number, j: number) => {
    const x = (i / across - 0.5) * width;
    const z = (j / along - 0.5) * depth;
    return [x, height(x, z), z] as const;
  };
  for (let j = 0; j < along; j++) {
    for (let i = 0; i < across; i++) {
      const a = at(i, j);
      const b = at(i + 1, j);
      const c = at(i, j + 1);
      const d = at(i + 1, j + 1);
      points.push(...a, ...c, ...b, ...b, ...c, ...d);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(points), 3));
  geometry.computeVertexNormals();
  return geometry;
}

export const group = (parent: Object3D, x = 0, y = 0, z = 0) => {
  const made = new Group();
  made.position.set(x, y, z);
  parent.add(made);
  return made;
};
