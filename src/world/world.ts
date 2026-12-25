import {
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  type Material,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { createBell } from "./scenes/bell";
import { createBooks } from "./scenes/books";
import { createCandles } from "./scenes/candles";
import { createChess } from "./scenes/chess";
import { createDesk } from "./scenes/desk";
import { createDish } from "./scenes/dish";
import { createEagle } from "./scenes/eagle";
import { createKeyboard, type SkillGroup } from "./scenes/keyboard";
import { createName } from "./scenes/name";
import { createRecord } from "./scenes/record";
import { type Model, smooth } from "./scenes/scene";
import { createShirts } from "./scenes/shirts";
import { signals } from "./signals";
import { sounds } from "./sound";
import { COLORS, createTextMode } from "./text-mode";

export type SceneName =
  | "name"
  | "desk"
  | "keyboard"
  | "chess"
  | "record"
  | "bell"
  | "candles"
  | "shirts"
  | "eagle"
  | "books"
  | "dish"
  | "end"
  /** Any words, for a project without its own picture. */
  | `word:${string}`;

export type Content = {
  family: string;
  name: string;
  skills: SkillGroup[];
  small: string[];
  /** The code that fills the screen between two pictures. */
  source: string;
};

type Options = {
  canvas: HTMLCanvasElement;
  content: Content;
  onReady: () => void;
};

const FIELD = 32;
const TAN = Math.tan((FIELD * Math.PI) / 360);
const SMALL = 900;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The part of the screen that the words leave free: left, top, right, bottom. */
function freeArea(side: string | undefined): [number, number, number, number] {
  const small = innerWidth < SMALL;
  if (side === "top") {
    const box = document.querySelector("h1")?.getBoundingClientRect();
    if (!box) return [0.03, 0.08, 0.97, 0.7];
    const top = (box.top + scrollY) / innerHeight;
    return [0.03, top + 0.01, 0.97, top + box.height / innerHeight - 0.01];
  }
  if (side === "all") return small ? [0.05, 0.12, 0.95, 0.52] : [0.05, 0.1, 0.95, 0.72];
  if (small) return [0.04, 0.1, 0.96, 0.56];
  return side === "left" ? [0.02, 0.1, 0.52, 0.92] : [0.48, 0.1, 0.98, 0.92];
}

export function createWorld({ canvas, content, onReady }: Options) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.autoClear = false;
  renderer.setClearColor(new Color(COLORS.ground), 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const text = createTextMode(renderer, content.family, content.source);

  const scene = new Scene();
  scene.fog = new Fog(new Color(COLORS.ground), 30, 80);
  const camera = new PerspectiveCamera(FIELD, 1, 1, 200);
  const sky = new HemisphereLight("#dfe6ff", "#2a35ff", 1.25);
  const key = new DirectionalLight("#fff4d8", 3.1);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.002;
  key.shadow.normalBias = 0.05;
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 60 });
  const rim = new DirectionalLight("#7df3ff", 1.1);
  scene.add(sky, key, key.target, rim, rim.target);

  const makers: Record<string, () => Model> = {
    name: () => createName(content.name.toUpperCase().split(" "), content.family),
    desk: createDesk,
    keyboard: () => createKeyboard(content.skills),
    chess: createChess,
    record: createRecord,
    bell: createBell,
    candles: createCandles,
    shirts: () => createShirts(content.small),
    eagle: createEagle,
    books: createBooks,
    dish: createDish,
    end: () =>
      createName(
        innerWidth < SMALL ? ["return", "0;"] : ["return 0;"],
        content.family,
        "#ffffff",
        false,
      ),
  };
  const models = new Map<SceneName, Model>();
  function model(name: SceneName) {
    let made = models.get(name);
    if (!made) {
      made = makers[name]?.() ?? createName(name.replace("word:", "").split(" "), content.family);
      models.set(name, made);
    }
    return made;
  }

  const stops = [...document.querySelectorAll<HTMLElement>("[data-scene]")].map((section) => ({
    section,
    space: section.querySelector<HTMLElement>(".space"),
    name: section.dataset.scene as SceneName,
    side: section.dataset.side,
  }));

  let width = 1;
  let height = 1;
  let ratio = 1;
  const { uniforms } = text;
  function resize() {
    ratio = Math.min(devicePixelRatio || 1, innerWidth < SMALL ? 3 : 2);
    const wide = Math.min(9, Math.max(5, innerWidth / 225));
    const size = text.resize(innerWidth, innerHeight, ratio, wide, wide * 1.72);
    width = size.width;
    height = size.height;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height);
    camera.aspect = width / height;
    dirty = true;
  }

  const pointer = { x: -9999, y: -9999, on: false, far: 0 };
  const goal = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  let dirty = true;
  let waveAge = 9;
  function onMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    if (!pointer.on) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    }
    pointer.on = true;
    goal.x = event.clientX;
    goal.y = event.clientY;
  }
  const onLeave = () => {
    pointer.on = false;
  };
  function onDown(event: PointerEvent) {
    if (!signals.motion || (event.target as Element).closest("a, button, input, textarea, .window"))
      return;
    uniforms.wave.value.set(event.clientX, event.clientY, 0, 1);
    waveAge = 0;
    sounds.arrive();
  }

  let shown = 0;
  let current: SceneName | undefined;
  let seconds = 0;
  let before = 0;
  let frame = 0;
  let ready = false;
  let opened = false;
  let lastSkill = -1;
  let slow = 0;
  let level = 0;
  let lastT = 0;
  let side: string | undefined;

  /** Finds the picture for this scroll position. */
  function find() {
    const small = innerWidth < SMALL;
    const line = innerHeight * (small ? 0.8 : 0.5);
    let index = 0;
    stops.forEach(({ section, space }, i) => {
      const box = ((small && space) || section).getBoundingClientRect();
      if (box.top <= line) index = i;
    });
    const stop = stops[index];
    if (!stop) return undefined;
    const box = ((small && stop.space) || stop.section).getBoundingClientRect();
    const covered =
      small &&
      box.bottom < 60 &&
      (stops[index + 1]?.space ?? stop.section).getBoundingClientRect().top > innerHeight;
    const t =
      index === 0
        ? clamp(-box.top / box.height)
        : small
          ? clamp((line - box.top) / (box.height + line - 60))
          : clamp((line - box.top) / box.height);
    let near = 1;
    if (!small) {
      const edge = innerHeight * 0.2;
      if (index > 0) near = Math.min(near, smooth(0.05, 1, (line - box.top) / edge));
      if (index < stops.length - 1)
        near = Math.min(near, smooth(0.05, 1, (box.bottom - line) / edge));
    }
    return { ...stop, t, near, covered };
  }

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const gap = now - before;
    before = now;
    const step = Math.min(0.05, gap / 1000);
    const at = find();
    if (!at || (at.covered && ready)) return;
    const moving = signals.motion;
    if (signals.skill !== lastSkill) {
      lastSkill = signals.skill;
      dirty = true;
    }
    if (!moving && !dirty && current === at.name) return;
    if (moving) seconds += step;

    // The old picture falls back into code before the next one appears.
    const aim = at.name === current ? at.near : 0;
    if (!moving) shown = 1;
    else if (shown < aim) shown = Math.min(aim, shown + step * (opened ? 1.5 : 0.55));
    else shown = Math.max(aim, shown - step * 3.4);
    if (at.name !== current && (shown < 0.02 || !moving)) {
      if (current) scene.remove(model(current).group);
      current = at.name;
      side = at.side;
      scene.add(model(current).group);
      if (ready) sounds.arrive();
      if (moving) shown = 0;
    }
    if (!current) return;
    const still = at.name === current ? at : undefined;
    const picture = model(current);
    lean.x += ((pointer.on && moving ? (pointer.x / width) * 2 - 1 : 0) - lean.x) * step * 3;
    lean.y += ((pointer.on && moving ? (pointer.y / height) * 2 - 1 : 0) - lean.y) * step * 3;
    if (still) lastT = moving ? still.t : still.name === "name" ? 0 : 0.5;
    const view = picture.update({
      t: lastT,
      seconds,
      step: moving ? step : 1,
      x: lean.x,
      y: lean.y,
    });

    const [left, top, right, bottom] = freeArea(side);
    const far = Math.max(
      view.size[0] / (2 * TAN * camera.aspect * (right - left)),
      view.size[1] / (2 * TAN * (bottom - top)),
    );
    const [x, y, z] = view.target;
    camera.position.set(
      x + Math.sin(view.yaw) * Math.cos(view.pitch) * far,
      y + Math.sin(view.pitch) * far,
      z + Math.cos(view.yaw) * Math.cos(view.pitch) * far,
    );
    camera.lookAt(x, y, z);
    camera.setViewOffset(
      width,
      height,
      -((left + right) / 2 - 0.5) * width,
      -((top + bottom) / 2 - 0.5) * height,
      width,
      height,
    );
    const fog = scene.fog as Fog;
    fog.near = far * 1.05;
    fog.far = far * 2.3 + 6;
    const from = view.yaw - 0.75;
    key.position.set(x + Math.sin(from) * 16, y + 19, z + Math.cos(from) * 16);
    key.target.position.set(x, y, z);
    rim.position.set(x - Math.sin(view.yaw - 0.6) * 20, y + 7, z - Math.cos(view.yaw - 0.6) * 20);
    rim.target.position.set(x, y, z);

    pointer.x += (goal.x - pointer.x) * Math.min(1, step * 14);
    pointer.y += (goal.y - pointer.y) * Math.min(1, step * 14);
    pointer.far += ((pointer.on && moving ? 1 : 0) - pointer.far) * Math.min(1, step * 6);
    uniforms.pointer.value.set(pointer.x, pointer.y, Math.max(0.01, pointer.far * 74));
    waveAge += step;
    uniforms.wave.value.z = waveAge * 1100;
    uniforms.wave.value.w = Math.max(0, 1 - waveAge * 0.7);
    uniforms.shown.value = shown;
    if (shown > 0.99) opened = true;
    uniforms.seconds.value = seconds;
    uniforms.scroll.value = Math.max(0, Math.floor(scrollY / uniforms.cell.value.y));
    text.render(shown > 0.005 ? scene : undefined, camera, picture.labels ?? []);
    dirty = false;

    if (!ready) {
      ready = true;
      onReady();
      idle();
      return;
    }
    // A slow device gets a simpler picture.
    slow = slow * 0.96 + (gap > 34 && gap < 400 ? 0.04 : 0);
    if (slow > 0.7 && level === 0 && seconds > 4) {
      level = 1;
      key.castShadow = false;
    }
  }

  /** Builds the other pictures while the page has nothing to do. */
  let building: ReturnType<typeof setTimeout>;
  function idle() {
    const next = stops.find(({ name }) => !models.has(name));
    if (!next) return;
    building = setTimeout(() => {
      model(next.name);
      idle();
    }, 90);
  }

  const markDirty = () => {
    dirty = true;
  };
  resize();
  addEventListener("resize", resize);
  addEventListener("scroll", markDirty, { passive: true });
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown);
  document.documentElement.addEventListener("pointerleave", onLeave);
  frame = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(building);
    removeEventListener("resize", resize);
    removeEventListener("scroll", markDirty);
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    for (const { group } of models.values()) {
      group.traverse((part) => {
        if (!(part instanceof Mesh)) return;
        part.geometry.dispose();
        for (const material of [part.material].flat() as Material[]) material.dispose();
      });
    }
    text.dispose();
    renderer.dispose();
  };
}
