import {
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  Group,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Ray,
  Raycaster,
  Scene,
  ShadowMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { type Block, dice, type Model } from "./kit";
import { signals } from "./signals";

/** Height of the screen in the 3D world. */
const VIEW = 10;
const DISTANCE = 42;
const INTRO = 2.2;

export type Place = {
  model: Model;
  /** The section it belongs to. */
  section: HTMLElement;
  /** Where it stands, as a share of the screen: left, top, right, bottom. */
  area: () => [number, number, number, number];
  /** Moves up with the page instead of standing still. */
  scrolls?: boolean;
};

type Shape = Place & {
  blocks: Block[];
  colors: Color[];
  center: Vector3;
  size: Vector2;
  floor: number;
  ground: Color;
  light: Color;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Every model gets the same number of blocks. The spare ones hide inside others. */
function prepare(place: Place, count: number): Shape {
  const { model } = place;
  const roll = dice(count);
  const order = model.blocks
    .map((block) => ({ block, key: block.x + block.y * 0.35 + roll() * 9 }))
    .sort((a, b) => a.key - b.key);
  let last = -1;
  const blocks = Array.from({ length: count }, (_, i) => {
    const index = Math.floor((i * order.length) / count);
    const block = order[index]?.block as Block;
    if (index !== last) {
      last = index;
      return block;
    }
    return { ...block, sx: 0, sy: 0, sz: 0 };
  });
  const turn = new Euler(model.pitch, model.yaw, 0);
  const point = new Vector3();
  const low = new Vector2(Infinity, Infinity);
  const high = new Vector2(-Infinity, -Infinity);
  let floor = Infinity;
  for (const b of model.blocks) {
    floor = Math.min(floor, b.y - b.sy / 2);
    point.set(b.x, b.y, b.z).applyEuler(turn);
    low.min(new Vector2(point.x - 0.6, point.y - 0.6));
    high.max(new Vector2(point.x + 0.6, point.y + 0.6));
  }
  const middle = new Vector2().addVectors(low, high).multiplyScalar(0.5);
  return {
    ...place,
    blocks,
    colors: blocks.map(({ color }) => new Color(color)),
    center: new Vector3(middle.x, middle.y, 0),
    size: new Vector2().subVectors(high, low),
    floor,
    ground: new Color(model.ground),
    light: new Color(model.light),
  };
}

export function createWorld(canvas: HTMLCanvasElement, places: Place[], onReady: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;

  const scene = new Scene();
  const rooms = new PMREMGenerator(renderer);
  scene.environment = rooms.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  rooms.dispose();

  const camera = new PerspectiveCamera(
    (2 * Math.atan(VIEW / 2 / DISTANCE) * 180) / Math.PI,
    1,
    1,
    160,
  );
  camera.position.z = DISTANCE;

  const key = new DirectionalLight("#fff6ea", 3.1);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 60 });
  key.shadow.camera.updateProjectionMatrix();
  const back = new DirectionalLight("#ffffff", 4);
  back.position.set(7, 3, -8);
  scene.add(key, key.target, back, new HemisphereLight("#dfe6ff", "#1a1f38", 0.7));

  const count = Math.max(...places.map(({ model }) => model.blocks.length));
  const shapes = places.map((place) => prepare(place, count));
  const first = shapes[0] as Shape;

  const material = new MeshStandardMaterial({ roughness: 0.42 });
  const blocks = new InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 1, 0.1), material, count);
  blocks.instanceMatrix.setUsage(DynamicDrawUsage);
  const tint = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
  tint.setUsage(DynamicDrawUsage);
  blocks.instanceColor = tint;
  blocks.castShadow = true;
  blocks.receiveShadow = true;
  blocks.frustumCulled = false;
  const floor = new Mesh(new PlaneGeometry(600, 600), new ShadowMaterial({ opacity: 0.42 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const stage = new Group();
  stage.add(blocks, floor);
  scene.add(stage);

  // Each block has its own way of flying.
  const roll = dice(99);
  const ways = Array.from({ length: count }, (_, i) => ({
    delay: (i / count) * 0.55 + roll() * 0.45,
    x: (roll() - 0.5) * 20,
    y: (roll() - 0.25) * 22,
    z: (roll() - 0.3) * 30,
    spin: new Vector3((roll() - 0.5) * 9, (roll() - 0.5) * 9, (roll() - 0.5) * 9),
  }));

  let width = 0;
  let height = 0;
  let quality = Math.min(devicePixelRatio, 2);
  function resize() {
    const phone = innerWidth < 900;
    // Phones change the height all the time while the address bar hides.
    if (innerWidth === width && phone && Math.abs(innerHeight - height) < 160) return;
    width = innerWidth;
    height = innerHeight;
    renderer.setPixelRatio(quality);
    renderer.setSize(width, height, false);
    canvas.style.height = `${height}px`;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    changed = true;
  }

  const pointer = new Vector2(0, 0);
  const eased = new Vector2(0, 0);
  let near = 0;
  let nearTarget = 0;
  const caster = new Raycaster();
  const ray = new Ray();
  const inverse = new Matrix4();
  type Wave = { ray: Ray; at: number };
  let waves: Wave[] = [];

  function aim(event: PointerEvent) {
    pointer.set((event.clientX / width) * 2 - 1, 1 - (event.clientY / height) * 2);
  }
  function onMove(event: PointerEvent) {
    aim(event);
    if (event.pointerType === "mouse") nearTarget = 1;
  }
  function onLeave() {
    nearTarget = 0;
  }
  function onDown(event: PointerEvent) {
    const target = event.target as Element;
    if (!signals.motion || target.closest("a, button, input, textarea, dialog")) return;
    aim(event);
    caster.setFromCamera(pointer, camera);
    waves = [
      ...waves.slice(-2),
      { ray: caster.ray.clone().applyMatrix4(inverse), at: performance.now() },
    ];
  }

  const placed = { x: 0, y: 0, scale: 0 };
  function locate(shape: Shape) {
    const [left, top, right, bottom] = shape.area();
    const unit = VIEW / height;
    const w = (right - left) * width * unit;
    const h = (bottom - top) * height * unit;
    placed.scale = Math.min(w / shape.size.x, h / shape.size.y);
    placed.x = ((left + right) / 2 - 0.5) * width * unit;
    placed.y = (0.5 - (top + bottom) / 2) * VIEW + (shape.scrolls ? scrollY * unit : 0);
    return placed;
  }

  const a = { ...(first.blocks[0] as Block) };
  const b = { ...a };
  const position = new Vector3();
  const size = new Vector3();
  const angles = new Euler();
  const turn = new Quaternion();
  const matrix = new Matrix4();
  const color = new Color();
  const closest = new Vector3();
  const ground = new Color();
  const colors = tint.array as Float32Array;

  let progress = 0;
  let started = 0;
  let before = 0;
  let changed = true;
  let memory = "";
  let frame = 0;
  let slow = 0;
  let ready = false;

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    started ||= now;
    const seconds = (now - started) / 1000;
    const step = Math.min(0.05, (now - before) / 1000);
    // Drop the sharpness, then the shadows, on a device that can't keep up.
    if (now - before > 30 && seconds > INTRO) slow++;
    else slow = Math.max(0, slow - 0.5);
    before = now;
    if (slow > 40) {
      slow = 0;
      if (quality > 1) {
        quality = Math.max(1, quality - 0.5);
        renderer.setPixelRatio(quality);
        renderer.setSize(width, height, false);
      } else if (key.castShadow) {
        key.castShadow = false;
      }
    }

    const { motion } = signals;
    let target = motion ? smooth(clamp(seconds / INTRO)) : 1;
    // On a phone the words cover the model most of the time.
    let seen = width >= 900;
    for (const { section } of shapes.slice(1)) {
      const { top } = section.getBoundingClientRect();
      seen ||= top < height * 0.7 && top > -height * 0.58;
      if (section !== first.section) target += clamp((height * 0.92 - top) / (height * 0.72));
    }
    progress = motion ? mix(progress, target, 1 - Math.exp(-step * 7)) : Math.round(target);
    if (Math.abs(progress - target) < 0.0004) progress = target;

    // With motion off, draw only when something really changed.
    const state = `${progress} ${signals.skill} ${scrollY < height ? scrollY : 0}`;
    if (!motion && !changed && state === memory) return;
    memory = state;
    changed = false;

    const index = Math.min(shapes.length - 2, Math.floor(progress));
    const from = shapes[index] as Shape;
    const to = shapes[index + 1] as Shape;
    const part = progress - index;
    const whole = smooth(part);
    const clock = motion ? seconds : 3;

    near = mix(near, motion ? nearTarget : 0, 1 - Math.exp(-step * 5));
    eased.lerp(pointer, 1 - Math.exp(-step * 6));
    const sway = motion ? 1 : 0;

    const start = { ...locate(from) };
    const end = locate(to);
    const scale = mix(start.scale, end.scale, whole);
    stage.position.set(mix(start.x, end.x, whole), mix(start.y, end.y, whole), 0);
    stage.scale.setScalar(scale);
    stage.rotation.set(
      mix(from.model.pitch, to.model.pitch, whole) - eased.y * 0.09 * near,
      mix(from.model.yaw, to.model.yaw, whole) +
        (Math.sin(clock * 0.45) * 0.07 + eased.x * 0.16 * near) * sway,
      0,
    );
    // Turn each model around its own middle.
    position.lerpVectors(from.center, to.center, whole).multiplyScalar(-scale);
    stage.position.add(position);
    stage.updateMatrixWorld();
    floor.position.y = mix(from.floor, to.floor, whole);

    key.position.set(stage.position.x - 9, 17, 13);
    key.target.position.set(stage.position.x * 0.8, 0, 0);
    back.color.lerpColors(from.light, to.light, whole);
    ground.lerpColors(from.ground, to.ground, whole);
    document.documentElement.style.setProperty("--ground", `#${ground.getHexString()}`);

    if (!seen && ready) return;

    inverse.copy(stage.matrixWorld).invert();
    caster.setFromCamera(eased, camera);
    ray.copy(caster.ray).applyMatrix4(inverse);
    const reach = 0.95 / scale;
    waves = waves.filter(({ at }) => now - at < 1600);

    for (let i = 0; i < count; i++) {
      const way = ways[i] as (typeof ways)[number];
      const p = smooth(clamp(part * 1.9 - way.delay * 0.9));
      const one = from.blocks[i] as Block;
      const two = to.blocks[i] as Block;
      Object.assign(a, one);
      Object.assign(b, two);
      if (p < 1) from.model.live?.(one, clock, a);
      if (p > 0) to.model.live?.(two, clock, b);
      const air = Math.sin(p * Math.PI);

      position.set(
        mix(a.x, b.x, p) + way.x * air,
        mix(a.y, b.y, p) + way.y * air,
        mix(a.z, b.z, p) + way.z * air,
      );
      angles.set(
        mix(a.rx, b.rx, p) + way.spin.x * air,
        mix(a.ry, b.ry, p) + way.spin.y * air,
        mix(a.rz, b.rz, p) + way.spin.z * air,
      );
      let glow = mix(a.glow, b.glow, p);

      if (near > 0.01) {
        ray.closestPointToPoint(position, closest);
        const distance = closest.distanceTo(position);
        if (distance < reach) {
          const force = (1 - distance / reach) ** 2 * near;
          closest.subVectors(position, closest).multiplyScalar((force * 2.4) / (distance + 0.5));
          position.add(closest).addScaledVector(ray.direction, -force * 3.5);
          angles.x += force * way.spin.x * 0.16;
          angles.z += force * way.spin.z * 0.16;
          glow += force * 0.25;
        }
      }
      for (const { ray: hit, at } of waves) {
        const age = (now - at) / 1000;
        const distance = Math.sqrt(hit.distanceSqToPoint(position)) * scale;
        const force = clamp(1 - Math.abs(distance - age * 6) / 0.7) * (1 - age / 1.6);
        if (force > 0) {
          position.addScaledVector(hit.direction, (-force * 0.7) / scale);
          glow += force * 0.7;
        }
      }

      size.set(
        Math.max(0.0001, mix(a.sx, b.sx, p)),
        Math.max(0.0001, mix(a.sy, b.sy, p)),
        Math.max(0.0001, mix(a.sz, b.sz, p)),
      );
      matrix.compose(position, turn.setFromEuler(angles), size);
      matrix.toArray(blocks.instanceMatrix.array, i * 16);
      color.lerpColors(from.colors[i] as Color, to.colors[i] as Color, p).multiplyScalar(1 + glow);
      color.toArray(colors, i * 3);
    }
    blocks.instanceMatrix.needsUpdate = true;
    tint.needsUpdate = true;
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  }

  resize();
  addEventListener("resize", resize);
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  frame = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(frame);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    blocks.geometry.dispose();
    blocks.dispose();
    material.dispose();
    floor.geometry.dispose();
    floor.material.dispose();
    scene.environment?.dispose();
    renderer.dispose();
  };
}
