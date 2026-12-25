import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  FogExp2,
  type Group,
  HalfFloatType,
  HemisphereLight,
  type Material,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Plane,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  type Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import type { ScreenName } from "@/content/projects";
import { createBoard } from "./board";
import {
  cardPlace,
  dice,
  distances,
  MEMORY,
  PORT,
  POWER,
  type Point,
  plan,
  ROM,
  SMALL,
  type Stop,
} from "./layout";
import { flow, NIGHT } from "./materials";
import { createCard } from "./parts/cards";
import { createMemory, type SkillGroup } from "./parts/memory";
import { type Can, createPort, createPower, createRom, createSmall } from "./parts/others";
import { createProcessor } from "./parts/processor";
import { signals } from "./signals";
import { sounds } from "./sound";

const FIELD = 30;

export type Area = [left: number, top: number, right: number, bottom: number];

export type Content = {
  family: string;
  name: string;
  lines: string[];
  strengths: string[];
  skills: SkillGroup[];
  projects: { id: string; name: string; screen: ScreenName }[];
  small: string[];
  jobs: Can[];
  education: string;
};

type Options = {
  canvas: HTMLCanvasElement;
  content: Content;
  /** The part of the screen that stays free for the 3D in each section. */
  area: (section: HTMLElement) => Area;
  onReady: () => void;
  onPower: () => void;
  /** Tells the small map where the visitor is, from 0 to 1 across the board. */
  onMove: (x: number, z: number) => void;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A dark studio with a few soft lamps. Metal parts reflect it. */
function studio(renderer: WebGLRenderer) {
  const scene = new Scene();
  const box = new BoxGeometry(1, 1, 1);
  const lamp = (color: string, power: number, size: number[], at: number[]) => {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) });
    const mesh = new Mesh(box, material);
    mesh.scale.set(size[0] ?? 1, size[1] ?? 1, size[2] ?? 1);
    mesh.position.set(at[0] ?? 0, at[1] ?? 0, at[2] ?? 0);
    scene.add(mesh);
  };
  scene.background = new Color("#04110d");
  lamp("#fff2dc", 9, [9, 0.2, 3], [-3, 9, -5]);
  lamp("#bfe9ff", 5, [3, 0.2, 10], [8, 8, 3]);
  lamp("#ffb45a", 7, [0.2, 3, 9], [-10, 3, 2]);
  lamp("#2affb0", 1.6, [12, 3, 0.2], [0, 2, -11]);
  lamp("#ffffff", 2.4, [10, 0.2, 1], [0, 7, 9]);
  const maker = new PMREMGenerator(renderer);
  const { texture } = maker.fromScene(scene, 0.03);
  maker.dispose();
  return texture;
}

export function createWorld({ canvas, content, area, onReady, onPower, onMove }: Options) {
  const { family, projects } = content;
  const renderer = new WebGLRenderer({ canvas, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;

  const scene = new Scene();
  scene.background = new Color(NIGHT);
  const fog = new FogExp2(NIGHT, 0.012);
  scene.fog = fog;
  scene.environment = studio(renderer);

  const camera = new PerspectiveCamera(FIELD, 1, 1, 420);
  const sky = new HemisphereLight("#a8d8d0", "#04271c", 0);
  const key = new DirectionalLight("#fff0d8", 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.05;
  const rim = new DirectionalLight("#7ad9ff", 0);
  // A soft light from the visitor, so that standing parts are not black.
  const fill = new DirectionalLight("#ffe9cf", 0);
  const torch = new PointLight("#ffbf70", 0, 34, 1.6);
  scene.add(sky, key, key.target, rim, rim.target, fill, fill.target, torch);

  // Build the board and put every part in its place.
  const map = plan(projects.length);
  scene.add(createBoard(map, projects.length, family));
  const put = ({ group }: { group: Group }, [x, z]: Point) => {
    group.position.set(x, 0, z);
    scene.add(group);
  };
  const processor = createProcessor(family, content.name, content.lines, content.strengths);
  const memory = createMemory(family, content.skills);
  const cards = projects.map(({ name, screen }) => createCard(family, name, screen));
  const small = createSmall(family, content.small);
  const power = createPower(family, content.jobs);
  const rom = createRom(family, content.education);
  const port = createPort();
  put(processor, [0, 0]);
  put(memory, [MEMORY[0], MEMORY[1] + 4]);
  cards.forEach((card, i) => {
    put(card, cardPlace(i));
  });
  put(small, SMALL);
  put(power, POWER);
  put(rom, ROM);
  put(port, PORT);

  // Dust in the light.
  const roll = dice(8);
  const dust = new BufferGeometry();
  const grains = new Float32Array(420 * 3);
  for (let i = 0; i < grains.length; i += 3) {
    grains[i] = mix(map.board.left, map.board.right, roll());
    grains[i + 1] = 1 + roll() ** 2 * 24;
    grains[i + 2] = mix(map.board.back, map.board.front, roll());
  }
  dust.setAttribute("position", new BufferAttribute(grains, 3));
  const haze = new PointsMaterial({
    color: "#ffd9a0",
    size: 0.13,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const motes = new Points(dust, haze);
  scene.add(motes);

  // Each section of the page has a stop on the board.
  const places = [
    "top",
    "about",
    "skills",
    ...projects.map(({ id }) => id),
    "smaller",
    "experience",
    "education",
    "contact",
    "end",
  ].flatMap((id) => {
    const section = document.getElementById(id);
    const index = projects.findIndex((project) => project.id === id);
    const stop = index >= 0 ? map.card(index) : map.stops[id];
    return section && stop ? [{ id, section, stop }] : [];
  });
  const along = distances(
    map.route,
    places.map(({ stop }): Point => [stop.at[0], stop.at[2]]),
  );
  const routeLength = map.route.slice(1).reduce((sum, end, i) => {
    const start = map.route[i] as Point;
    return sum + Math.hypot(end[0] - start[0], end[1] - start[1]);
  }, 0);
  along[0] = 0;
  along[along.length - 1] = routeLength + 4;
  const groups = [...document.querySelectorAll<HTMLElement>("#skills [data-group]")];

  // Bright things bloom.
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.2, 0.5, 1.5);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let width = 0;
  let height = 0;
  let quality = Math.min(devicePixelRatio, 1.75);
  let changed = true;
  function setSize() {
    renderer.setPixelRatio(quality);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(quality);
    composer.setSize(width, height);
    bloom.setSize((width * quality) / 2, (height * quality) / 2);
    changed = true;
  }
  function resize() {
    // Phones change the height all the time while the address bar hides.
    const same = innerWidth === width && innerWidth < 900;
    if (same && Math.abs(innerHeight - height) < 160) return;
    width = innerWidth;
    height = innerHeight;
    canvas.style.height = `${height}px`;
    camera.aspect = width / height;
    setSize();
  }

  const pointer = new Vector2();
  const eased = new Vector2();
  let near = 0;
  let nearTarget = 0;
  const caster = new Raycaster();
  const ground = new Plane(new Vector3(0, 1, 0), 0);
  const spot = new Vector3();
  let next = 0;
  const waves = flow.waves.value;

  /** Sends a ring of light over the board. */
  function pulse(x: number, z: number, strength: number) {
    waves[next % waves.length]?.set(x, z, 0, strength);
    next++;
  }
  function aim(event: PointerEvent) {
    pointer.set((event.clientX / width) * 2 - 1, 1 - (event.clientY / height) * 2);
  }
  function onPointer(event: PointerEvent) {
    aim(event);
    if (event.pointerType === "mouse") nearTarget = 1;
  }
  function onLeave() {
    nearTarget = 0;
  }
  function onDown(event: PointerEvent) {
    const element = event.target as Element;
    if (!signals.motion || element.closest("a, button, input, textarea, dialog")) return;
    aim(event);
    caster.setFromCamera(pointer, camera);
    if (caster.ray.intersectPlane(ground, spot)) pulse(spot.x, spot.z, 1);
  }

  /** Where the camera must stand for a stop, so that it fills its part of the screen. */
  function frameOf({ section, stop }: { section: HTMLElement; stop: Stop }) {
    const [left, top, right, bottom] = area(section);
    const tall = 2 * Math.tan((FIELD * Math.PI) / 360);
    return {
      distance: Math.max(
        stop.height / (tall * (bottom - top)),
        stop.width / (tall * camera.aspect * (right - left)),
      ),
      x: 0.5 - (left + right) / 2,
      y: 0.5 - (top + bottom) / 2 + (section.id === "top" ? scrollY / height : 0),
    };
  }

  const center = new Vector3();
  let progress = -1;
  let before = 0;
  let clock = 0;
  let spread = 0;
  let current = 0;
  let sent = signals.sentAt;
  let memoryOf = "";
  let slow = 0;
  let frame = 0;
  let ready = false;
  let told = false;

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const gap = before ? now - before : 16;
    const step = Math.min(0.05, gap / 1000);
    before = now;
    // A device that can't keep up gets less sharpness, then no bloom, then no shadows.
    slow = gap > 30 && gap < 500 && ready ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 40) {
      slow = 0;
      if (quality > 1) {
        quality = Math.max(1, quality - 0.375);
        setSize();
      } else if (bloom.enabled) bloom.enabled = false;
      else key.castShadow = false;
    }

    const { motion } = signals;
    let goal = 0;
    let seen = width >= 900;
    for (const { id, section } of places) {
      const { top } = section.getBoundingClientRect();
      seen ||= top < height * 0.7 && top > -height * 0.58;
      if (id !== "top") goal += clamp((height * 0.95 - top) / (height * 0.8));
    }
    // Scrolling also switches the board on.
    if (!signals.power && (goal > 0.05 || !motion)) signals.power = true;
    if (signals.power && !told) {
      told = true;
      onPower();
      sounds.power();
    }
    if (progress < 0) progress = goal;
    progress = motion ? mix(progress, goal, 1 - Math.exp(-step * 4.5)) : Math.round(goal);
    if (Math.abs(progress - goal) < 0.0003) progress = goal;

    const state = `${progress} ${signals.skill} ${scrollY < height ? scrollY : 0} ${signals.sentAt}`;
    if (!motion && !changed && state === memoryOf) return;
    memoryOf = state;
    changed = false;

    if (motion) clock += step;
    if (signals.power) spread = motion ? spread + step * (14 + spread * 1.5) : 400;
    spread = Math.min(spread, 400);
    const light = clamp(spread / 30);

    const index = Math.min(places.length - 2, Math.floor(progress));
    const from = places[index] as (typeof places)[number];
    const to = places[index + 1] as (typeof places)[number];
    const part = smooth(progress - index);
    const nearest = Math.round(progress);
    if (nearest !== current) {
      current = nearest;
      const at = places[nearest]?.stop.at;
      if (at && motion) pulse(at[0], at[2], 0.8);
      if (motion) sounds.arrive();
    }
    if (signals.sentAt !== sent) {
      sent = signals.sentAt;
      pulse(PORT[0], PORT[1], 1.4);
      sounds.send();
    }
    if (!seen && ready) return;

    near = mix(near, motion ? nearTarget : 0, 1 - Math.exp(-step * 5));
    eased.lerp(pointer, 1 - Math.exp(-step * 5));

    // Fly from one stop to the next, and rise a little on the way.
    const one = frameOf(from);
    const two = frameOf(to);
    const travel = Math.hypot(to.stop.at[0] - from.stop.at[0], to.stop.at[2] - from.stop.at[2]);
    const rise = Math.sin(part * Math.PI) * Math.min(1, travel / 40);
    const distance = mix(one.distance, two.distance, part) * (1 + rise * 0.22);
    const yaw =
      mix(from.stop.yaw, to.stop.yaw, part) +
      Math.sin(clock * 0.32) * 0.035 * (motion ? 1 : 0) +
      eased.x * 0.075 * near;
    const pitch = Math.max(
      0.06,
      mix(from.stop.pitch, to.stop.pitch, part) + rise * 0.2 - eased.y * 0.05 * near,
    );
    center.set(
      mix(from.stop.at[0], to.stop.at[0], part),
      mix(from.stop.at[1], to.stop.at[1], part),
      mix(from.stop.at[2], to.stop.at[2], part),
    );
    camera.position.set(
      center.x + distance * Math.sin(yaw) * Math.cos(pitch),
      center.y + distance * Math.sin(pitch),
      center.z + distance * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(center);
    camera.near = Math.max(1, distance * 0.05);
    camera.far = distance * 2 + 260;
    camera.setViewOffset(
      width,
      height,
      mix(one.x, two.x, part) * width,
      mix(one.y, two.y, part) * height,
      width,
      height,
    );
    camera.updateMatrixWorld();
    fog.density = 0.78 / (distance + 22);

    // Night at first. The light grows when the board gets power.
    sky.intensity = 0.2 + light * 0.25;
    key.intensity = 0.35 + light * 0.95;
    rim.intensity = 0.26;
    fill.intensity = 0.1 + light * 0.75;
    scene.environmentIntensity = 0.26 + light * 0.2;
    haze.opacity = light * 0.75;
    motes.position.y = Math.sin(clock * 0.2) * 0.8;
    const turn = yaw - 0.75;
    key.position.set(center.x + Math.sin(turn) * 40, center.y + 58, center.z + Math.cos(turn) * 40);
    key.target.position.copy(center);
    rim.position.set(center.x - Math.sin(yaw) * 40, 16, center.z - Math.cos(yaw) * 40);
    rim.target.position.copy(center);
    fill.position.copy(camera.position);
    fill.target.position.copy(center);
    const reach = Math.min(90, distance * 0.62);
    if (Math.abs(key.shadow.camera.right - reach) > 0.5) {
      Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach });
      key.shadow.camera.far = 190;
      key.shadow.camera.updateProjectionMatrix();
    }

    flow.time.value = clock;
    flow.power.value = spread;
    flow.route.value = mix(along[index] ?? 0, along[index + 1] ?? 0, part);
    flow.near.value = near;
    caster.setFromCamera(eased, camera);
    if (caster.ray.intersectPlane(ground, spot)) {
      flow.pointer.value.set(spot.x, spot.z);
      torch.position.set(spot.x, 4.5, spot.z);
    }
    torch.intensity = near * light * 60;
    for (const wave of waves) {
      wave.z += step * (18 + wave.z * 0.6);
      wave.w = wave.z > 90 ? 0 : wave.w * Math.exp(-step * 0.9);
    }

    // Every part moves by itself.
    const shown = (id: string) => {
      const at = places.findIndex((place) => place.id === id);
      return smooth(clamp(1.15 - Math.abs(progress - at) * 1.15));
    };
    const about = shown("about");
    processor.update(smooth(clamp(about * 1.6 - 0.6)), clock, light);
    let active = 0;
    groups.forEach((element, i) => {
      if (element.getBoundingClientRect().top < height * 0.62) active = i;
    });
    memory.update(active, clock, motion ? step : 9, clamp((spread - 24) / 12));
    projects.forEach(({ id }, i) => {
      cards[i]?.update(shown(id), clock, clamp((spread - 34) / 12));
    });
    small.update(clock, light);
    power.update(clock, light);
    rom.update(clock, light);
    port.update(clock, light);
    onMove(
      (center.x - map.board.left) / (map.board.right - map.board.left),
      (center.z - map.board.back) / (map.board.front - map.board.back),
    );

    composer.render(step);
    if (!ready) {
      ready = true;
      before = 0;
      onReady();
    }
  }

  resize();
  // Prepare everything first, so the first scroll does not stop for it.
  let closed = false;
  void renderer.compileAsync(scene, camera).then(() => {
    if (!closed) frame = requestAnimationFrame(draw);
  });
  addEventListener("resize", resize);
  addEventListener("pointermove", onPointer, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);

  return () => {
    closed = true;
    cancelAnimationFrame(frame);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", onPointer);
    removeEventListener("pointerdown", onDown);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    scene.traverse((object) => {
      if (!(object instanceof Mesh || object instanceof Points)) return;
      object.geometry.dispose();
      for (const material of [object.material].flat() as Material[]) {
        for (const value of Object.values(material)) {
          if ((value as Texture | null)?.isTexture) (value as Texture).dispose();
        }
        material.dispose();
      }
    });
    scene.environment?.dispose();
    composer.dispose();
    renderer.dispose();
  };
}
