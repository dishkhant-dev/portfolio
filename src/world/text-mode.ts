import {
  type Camera,
  DataTexture,
  DepthTexture,
  GLSL3,
  Mesh,
  NearestFilter,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { type CodeLine, readCode } from "./code";

/** Letters that can draw a picture, chosen by their shape. */
const DRAWING = " .'`,:;-_=+~^\"!/\\|()[]{}<>*?icvxzJLTYnuoarte17I2s35SaeXZPFEKUVAHDRNMWBQ08&%$#@";
const PENS = [...new Set(DRAWING)];
const FIRST = 32;
const COLUMNS = 16;
const ROWS = 6;
const CODE_ROWS = 256;

/** The colours of the classic blue editor. */
export const COLORS = {
  ground: "#0d15b5",
  shade: "#070b6b",
  white: "#ffffff",
  yellow: "#ffe95c",
  cyan: "#7df3ff",
  green: "#4dff88",
  red: "#ff7a6b",
  gray: "#c9ced8",
} as const;

const rgb = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return new Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

const SCREEN = /* glsl */ `
  out vec2 at;
  void main() {
    at = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }`;

/** Looks at six points of each cell, then picks the letter with the same shape. */
const PICK = /* glsl */ `
  precision highp float;
  layout(location = 0) out vec4 front;
  layout(location = 1) out vec4 back;
  uniform sampler2D picture;
  uniform sampler2D code;
  uniform sampler2D labels;
  uniform ivec2 cells;
  uniform int scroll;
  uniform float shown;
  uniform float seconds;
  uniform vec3 pointer;
  uniform vec4 wave;
  uniform vec2 cell;
  uniform vec3 ground;
  uniform vec3 shade;
  uniform vec3 inks[8];
  uniform vec3 shapeA[${PENS.length}];
  uniform vec3 shapeB[${PENS.length}];
  uniform int pens[${PENS.length}];

  float random(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  vec3 screen(vec3 c) {
    return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  }
  void main() {
    ivec2 id = ivec2(gl_FragCoord.xy);
    ivec2 place = ivec2(id.x, cells.y - 1 - id.y);
    vec2 center = (vec2(place) + 0.5) * cell;

    vec4 s[6];
    vec4 sum = vec4(0.0);
    for (int i = 0; i < 6; i++) {
      s[i] = texelFetch(picture, ivec2(id.x * 2 + i % 2, id.y * 3 + 2 - i / 2), 0);
      sum += s[i];
    }
    sum /= 6.0;

    vec4 line = texelFetch(code, ivec2(place.x, (place.y + scroll) % ${CODE_ROWS}), 0) * 255.0;
    int written = int(line.r + 0.5);
    int kind = int(line.g + 0.5);
    int flowing = int(line.b + 0.5);

    // How much of the picture is here. Near the pointer you see the code behind it.
    float dust = random(vec2(place) * 0.37 + 0.5);
    float reach = distance(center, pointer.xy);
    float lens = (1.0 - smoothstep(pointer.z * 0.55, pointer.z, reach)) * 1.3;
    float ring = abs(distance(center, wave.xy) - wave.z);
    float hit = (1.0 - smoothstep(20.0, 120.0, ring)) * wave.w;
    float amount = shown * 1.16 - 0.08 - lens - hit;
    float turn = amount - dust;

    vec3 ink;
    vec3 paper = ground;
    int letter;
    if (turn < 0.0 || sum.a < 0.03) {
      letter = written;
      float quiet = turn < 0.0 ? max(1.0 - shown, max(lens * 0.77, 0.4)) : 0.0;
      ink = mix(ground, inks[kind], mix(0.17, 0.95, quiet));
      if (turn < 0.0 && lens + hit > 0.2) paper = shade;
    } else {
      // Two colours for each cell: the bright part is ink and the dark part is paper.
      vec3 c[6];
      float x[6];
      float top = 0.0;
      float low = 1.0;
      for (int i = 0; i < 6; i++) {
        vec3 solid = screen(s[i].rgb / max(s[i].a, 0.001));
        c[i] = mix(ground, solid, s[i].a);
        x[i] = dot(c[i], vec3(0.36, 0.52, 0.12));
        top = max(top, x[i]);
        low = min(low, x[i]);
      }
      float middle = (top + low) * 0.5;
      vec3 light = vec3(0.0);
      vec3 dark = vec3(0.0);
      float lights = 0.0;
      for (int i = 0; i < 6; i++) {
        float on = step(middle, x[i]);
        light += c[i] * on;
        dark += c[i] * (1.0 - on);
        lights += on;
      }
      light /= lights;
      dark = lights > 5.5 ? light : dark / (6.0 - lights);
      if (top - low < 0.09) {
        // A smooth surface is written in code.
        vec3 color = (light + dark) * 0.5;
        letter = flowing;
        float bright = max(color.r, max(color.g, color.b));
        paper = mix(color * 0.62, color, 0.12);
        ink = mix(paper, min(color * 1.18, vec3(1.0)), mix(0.35, 1.0, smoothstep(0.45, 0.95, bright)));
      } else {
        paper = dark * 0.86;
        ink = min(light * 1.08, vec3(1.0));
        vec3 a;
        vec3 b;
        for (int i = 0; i < 3; i++) {
          a[i] = smoothstep(low, top, x[i]);
          b[i] = smoothstep(low, top, x[i + 3]);
        }
        float best = 1e9;
        letter = 32;
        for (int i = 0; i < ${PENS.length}; i++) {
          vec3 p = a - shapeA[i];
          vec3 q = b - shapeB[i];
          float far = dot(p, p) + dot(q, q);
          if (far < best) {
            best = far;
            letter = pens[i];
          }
        }
        // Letters never cover a whole cell, so a cell that is mostly bright gets brighter paper.
        paper = mix(paper, light * 0.62, smoothstep(3.0, 6.0, lights));
      }
    }
    // The edge between code and picture sparkles.
    if (abs(turn) < 0.035 && shown > 0.02 && shown < 0.98) {
      letter = 33 + int(random(vec2(place) + floor(seconds * 18.0)) * 90.0);
      ink = shade;
      paper = inks[0];
    }
    vec4 label = texelFetch(labels, place, 0) * 255.0;
    if (label.r > 0.5 && turn > 0.0) {
      letter = int(label.r + 0.5);
      ink = inks[int(label.g + 0.5)];
      if (label.b > 0.5) paper = inks[int(label.b + 0.5)];
      if (label.b > 0.5 && label.g < 0.5) ink = shade;
    }
    front = vec4(ink, float(letter) / 255.0);
    back = vec4(paper, 1.0);
  }`;

/** Prints the chosen letters. */
const PRINT = /* glsl */ `
  precision highp float;
  out vec4 color;
  uniform sampler2D front;
  uniform sampler2D back;
  uniform sampler2D font;
  uniform ivec2 cells;
  uniform ivec2 dots;
  uniform float tall;
  void main() {
    ivec2 dot = ivec2(gl_FragCoord.x, tall - gl_FragCoord.y);
    ivec2 place = dot / dots;
    ivec2 id = ivec2(min(place.x, cells.x - 1), max(cells.y - 1 - place.y, 0));
    vec4 ink = texelFetch(front, id, 0);
    vec3 paper = texelFetch(back, id, 0).rgb;
    int letter = clamp(int(ink.a * 255.0 + 0.5) - ${FIRST}, 0, 95);
    ivec2 corner = ivec2(letter % ${COLUMNS}, letter / ${COLUMNS}) * dots;
    float on = texelFetch(font, corner + dot % dots, 0).r;
    color = vec4(mix(paper, ink.rgb, on), 1.0);
  }`;

export type Label = {
  text: string;
  /** Where it stands in the picture. */
  at: Vector3;
  /** Rows below that place. */
  below?: number;
  ink?: number;
  paper?: number;
};

/** Draws any 3D scene with letters only, as a computer screen in text mode does. */
export function createTextMode(renderer: WebGLRenderer, family: string, source: string) {
  const lines = readCode(source);
  const stream = lines
    .map(({ text }) => text)
    .join("")
    .replace(/\s+/g, "");
  const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const plane = new PlaneGeometry(2, 2);
  const uniforms = {
    picture: { value: null as unknown },
    code: { value: null as unknown },
    labels: { value: null as unknown },
    font: { value: null as unknown },
    front: { value: null as unknown },
    back: { value: null as unknown },
    cells: { value: new Vector2(1, 1) },
    dots: { value: new Vector2(8, 14) },
    tall: { value: 1 },
    scroll: { value: 0 },
    shown: { value: 0 },
    seconds: { value: 0 },
    pointer: { value: new Vector3(-9999, -9999, 1) },
    wave: { value: new Vector4(0, 0, 0, 0) },
    cell: { value: new Vector2(8, 14) },
    ground: { value: rgb(COLORS.ground) },
    shade: { value: rgb(COLORS.shade) },
    // Plain code, comment, string, key word, number, then colours for labels.
    inks: {
      value: [
        COLORS.yellow,
        "#8f98f5",
        COLORS.cyan,
        COLORS.white,
        COLORS.green,
        COLORS.red,
        COLORS.gray,
        COLORS.shade,
      ].map(rgb),
    },
    shapeA: { value: PENS.map(() => new Vector3()) },
    shapeB: { value: PENS.map(() => new Vector3()) },
    pens: { value: PENS.map((letter) => letter.charCodeAt(0)) },
  };
  const make = (fragmentShader: string) => {
    const scene = new Scene();
    const material = new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: SCREEN,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
      blending: NoBlending,
    });
    const mesh = new Mesh(plane, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { scene, material };
  };
  const pick = make(PICK);
  const print = make(PRINT);

  const picture = new WebGLRenderTarget(2, 3, { samples: 4 });
  picture.texture.minFilter = NearestFilter;
  picture.texture.magFilter = NearestFilter;
  picture.depthTexture = new DepthTexture(2, 3);
  const letters = new WebGLRenderTarget(1, 1, {
    count: 2,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthBuffer: false,
  });
  uniforms.picture.value = picture.texture;
  uniforms.front.value = letters.textures[0];
  uniforms.back.value = letters.textures[1];

  let columns = 1;
  let rows = 1;
  let labels = new Uint8Array(4);
  let labelTexture: DataTexture | undefined;
  let codeTexture: DataTexture | undefined;
  let fontTexture: DataTexture | undefined;
  let fontKey = "";

  /** Draws every letter once, at the exact size of a cell, and measures its shape. */
  function drawFont(wide: number, high: number) {
    const canvas = document.createElement("canvas");
    canvas.width = wide * COLUMNS;
    canvas.height = high * ROWS;
    const pen = canvas.getContext("2d", { willReadFrequently: true });
    if (!pen) throw new Error("No canvas for the letters");
    const first = family.split(",")[0] ?? "monospace";
    let size = high * 0.86;
    pen.font = `600 ${size}px ${first}, monospace`;
    size *= Math.min(1, (wide * 1.02) / pen.measureText("M").width);
    pen.font = `600 ${size}px ${first}, monospace`;
    pen.fillStyle = "#fff";
    pen.textAlign = "center";
    pen.textBaseline = "alphabetic";
    for (let i = 0; i < COLUMNS * ROWS; i++) {
      const x = (i % COLUMNS) * wide;
      const y = Math.floor(i / COLUMNS) * high;
      pen.save();
      pen.beginPath();
      pen.rect(x, y, wide, high);
      pen.clip();
      pen.fillText(String.fromCharCode(FIRST + i), x + wide / 2, y + high * 0.5 + size * 0.36);
      pen.restore();
    }
    const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
    const ink = new Uint8Array(canvas.width * canvas.height);
    for (let i = 0; i < ink.length; i++) ink[i] = data[i * 4 + 3] ?? 0;
    fontTexture?.dispose();
    fontTexture = new DataTexture(ink, canvas.width, canvas.height, RedFormat);
    fontTexture.unpackAlignment = 1;
    fontTexture.needsUpdate = true;
    uniforms.font.value = fontTexture;

    const top = [0, 0, 0, 0, 0, 0];
    const shapes = PENS.map((letter) => {
      const i = letter.charCodeAt(0) - FIRST;
      const parts = [0, 0, 0, 0, 0, 0];
      for (let y = 0; y < high; y++) {
        for (let x = 0; x < wide; x++) {
          const at = (Math.floor(i / COLUMNS) * high + y) * canvas.width + (i % COLUMNS) * wide + x;
          const part = Math.floor((y / high) * 3) * 2 + (x * 2 < wide ? 0 : 1);
          parts[part] = (parts[part] ?? 0) + (ink[at] ?? 0);
        }
      }
      parts.forEach((value, k) => {
        top[k] = Math.max(top[k] ?? 0, value);
      });
      return parts;
    });
    shapes.forEach((parts, i) => {
      const [a = 0, b = 0, c = 0, d = 0, e = 0, f = 0] = parts.map((v, k) => v / (top[k] || 1));
      uniforms.shapeA.value[i]?.set(a, b, c);
      uniforms.shapeB.value[i]?.set(d, e, f);
    });
  }

  /** Lays the code out in columns, as an editor with split windows does. */
  function drawCode() {
    const data = new Uint8Array(columns * CODE_ROWS * 4);
    const wide = 92;
    for (let y = 0; y < CODE_ROWS; y++) {
      for (let x = 0; x < columns; x++) {
        const at = (y * columns + x) * 4;
        const split = Math.floor(x / wide);
        const line: CodeLine | undefined = lines[(y + split * 97) % lines.length];
        const inside = (x % wide) - 1;
        data[at] = line?.text.charCodeAt(inside) || 32;
        data[at + 1] = line?.kinds[inside] ?? 0;
        data[at + 2] = stream.charCodeAt((y * columns + x) % stream.length) || 32;
        data[at + 3] = 255;
      }
    }
    codeTexture?.dispose();
    codeTexture = new DataTexture(data, columns, CODE_ROWS, RGBAFormat);
    codeTexture.wrapT = RepeatWrapping;
    codeTexture.needsUpdate = true;
    uniforms.code.value = codeTexture;
  }

  const spot = new Vector3();
  return {
    uniforms,
    get columns() {
      return columns;
    },
    get rows() {
      return rows;
    },
    /** `wide` and `high` are the size of one letter in screen dots. */
    resize(width: number, height: number, ratio: number, wide: number, high: number) {
      const w = Math.round(wide * ratio);
      const h = Math.round(high * ratio);
      columns = Math.ceil((width * ratio) / w);
      rows = Math.ceil((height * ratio) / h);
      uniforms.cells.value.set(columns, rows);
      uniforms.dots.value.set(w, h);
      uniforms.cell.value.set(w / ratio, h / ratio);
      uniforms.tall.value = rows * h;
      picture.setSize(columns * 2, rows * 3);
      letters.setSize(columns, rows);
      if (fontKey !== `${w} ${h}`) {
        drawFont(w, h);
        fontKey = `${w} ${h}`;
      }
      drawCode();
      labels = new Uint8Array(columns * rows * 4);
      labelTexture?.dispose();
      labelTexture = new DataTexture(labels, columns, rows, RGBAFormat);
      uniforms.labels.value = labelTexture;
      return { width: (columns * w) / ratio, height: (rows * h) / ratio };
    },
    render(scene: Scene | undefined, camera: Camera, words: Label[]) {
      labels.fill(0);
      for (const { text, at, below = 0, ink = 0, paper = 0 } of words) {
        spot.copy(at).project(camera);
        if (spot.z > 1) continue;
        const y = Math.floor((0.5 - spot.y / 2) * rows) + below;
        const x = Math.round((0.5 + spot.x / 2) * columns - text.length / 2);
        if (y < 0 || y >= rows) continue;
        for (let i = 0; i < text.length; i++) {
          if (x + i < 0 || x + i >= columns) continue;
          const place = (y * columns + x + i) * 4;
          labels[place] = text.charCodeAt(i);
          labels[place + 1] = ink;
          labels[place + 2] = paper;
        }
      }
      if (labelTexture) labelTexture.needsUpdate = true;
      renderer.setRenderTarget(picture);
      renderer.clear();
      if (scene) renderer.render(scene, camera);
      renderer.setRenderTarget(letters);
      renderer.render(pick.scene, flat);
      renderer.setRenderTarget(null);
      renderer.render(print.scene, flat);
    },
    dispose() {
      picture.dispose();
      letters.dispose();
      plane.dispose();
      pick.material.dispose();
      print.material.dispose();
      codeTexture?.dispose();
      labelTexture?.dispose();
      fontTexture?.dispose();
    },
  };
}
