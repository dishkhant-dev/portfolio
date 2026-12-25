import {
  CanvasTexture,
  Color,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Vector2,
  Vector4,
} from "three";

export const GOLD = "#ffc56b";
export const NIGHT = "#03130f";

/** Values that every glowing line on the board shares. */
export const flow = {
  time: { value: 0 },
  /** How far the light has spread from the processor. */
  power: { value: 0 },
  /** How far the visitor has come along the main line. */
  route: { value: 0 },
  pointer: { value: new Vector2(0, 0) },
  near: { value: 0 },
  /** Waves of light: x, z, radius, strength. */
  waves: { value: [new Vector4(), new Vector4(), new Vector4(), new Vector4()] },
};

const lit = (color: string, roughness: number, metalness = 0) =>
  new MeshStandardMaterial({ color, roughness, metalness });

export const materials = {
  mask: lit("#0b5a3e", 0.36, 0.1),
  black: lit("#15181a", 0.5),
  chip: lit("#1c2022", 0.62),
  plastic: lit("#0e1012", 0.42),
  gold: lit("#e9ab4e", 0.26, 1),
  steel: lit("#c4ccd0", 0.4, 1),
  dark: lit("#394246", 0.4, 0.9),
  tan: lit("#b08455", 0.55),
  white: lit("#e8efe9", 0.5),
};

/** Lines on the board. They glow where electricity runs. */
export function lineMaterial(main: boolean) {
  const material = new MeshStandardMaterial({
    color: main ? "#e9ab4e" : "#15805a",
    roughness: main ? 0.28 : 0.4,
    metalness: main ? 1 : 0.25,
    polygonOffset: true,
    polygonOffsetFactor: main ? -4 : -2,
    polygonOffsetUnits: main ? -4 : -2,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = flow.time;
    shader.uniforms.uPower = flow.power;
    shader.uniforms.uRoute = flow.route;
    shader.uniforms.uPointer = flow.pointer;
    shader.uniforms.uNear = flow.near;
    shader.uniforms.uWaves = flow.waves;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nattribute vec2 aLine;\nvarying vec2 vLine;\nvarying vec2 vPlace;",
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvLine = aLine;\nvPlace = position.xz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec2 vLine;
        varying vec2 vPlace;
        uniform float uTime, uPower, uRoute, uNear;
        uniform vec2 uPointer;
        uniform vec4 uWaves[4];`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float on = smoothstep(uPower, uPower - 9.0, length(vPlace));
        float edge = exp(-pow((length(vPlace) - uPower + 3.0) / 3.0, 2.0));
        float glow = 0.0;
        ${
          main
            ? `float done = smoothstep(uRoute + 1.0, uRoute - 1.0, vLine.x);
        float head = exp(-abs(vLine.x - uRoute) * 0.16) * done;
        float run = pow(fract(vLine.x * 0.03 - uTime * 0.55 + vLine.y * 0.13), 14.0);
        glow = on * (0.05 + done * (0.4 + run * 2.0) + head * 3.0);`
            : `float run = pow(fract(vLine.x * 0.022 - uTime * (0.16 + vLine.y * 0.22) + vLine.y * 7.0), 18.0);
        glow = on * (0.07 + run * 2.8 * step(0.2, fract(vLine.y * 13.0)));`
        }
        float away = distance(vPlace, uPointer);
        glow += on * uNear * exp(-away * away * 0.035) * ${main ? "0.8" : "1.3"};
        for (int i = 0; i < 4; i++) {
          glow += on * uWaves[i].w * exp(-pow((distance(vPlace, uWaves[i].xy) - uWaves[i].z) / 2.2, 2.0)) * 2.6;
        }
        glow += edge * 5.0 * step(0.5, uPower);
        totalEmissiveRadiance += mix(vec3(1.0, 0.56, 0.16), vec3(1.0, 0.86, 0.6), min(1.0, glow * 0.3)) * glow;`,
      );
  };
  // Three.js reuses programs, so the two kinds need different names.
  material.customProgramCacheKey = () => (main ? "main line" : "line");
  return material;
}

/** A light that is bright enough to bloom. */
export function glowing(color: string, strength = 1) {
  return new MeshBasicMaterial({ color: new Color(color).multiplyScalar(strength) });
}

type Draw = (pen: CanvasRenderingContext2D, width: number, height: number) => void;

/** Draws on a canvas and makes a picture for a surface. */
export function picture(width: number, height: number, draw: Draw, color = true) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  if (pen) draw(pen, width, height);
  const texture = new CanvasTexture(canvas);
  if (color) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Text in the same typeface as the page. `size` is in pixels. */
export function type(
  pen: CanvasRenderingContext2D,
  family: string,
  text: string,
  x: number,
  y: number,
  size: number,
  { weight = 600, fit = 0, align = "left" as CanvasTextAlign, style = "expanded" } = {},
) {
  let actual = size;
  pen.textAlign = align;
  pen.font = `${style} ${weight} ${actual}px ${family}`;
  if (fit) {
    const width = pen.measureText(text).width;
    if (width > fit) {
      actual = (size * fit) / width;
      pen.font = `${style} ${weight} ${actual}px ${family}`;
    }
  }
  pen.fillText(text, x, y);
  return actual;
}

/** White print on the board, as on a real one. It lies flat, and reads from the front. */
export function print(width: number, depth: number, draw: Draw, detail = 40) {
  const map = picture(Math.round(width * detail), Math.round(depth * detail), draw);
  const mesh = new Mesh(
    new PlaneGeometry(width, depth),
    new MeshStandardMaterial({
      map,
      emissive: "#ffffff",
      emissiveMap: map,
      emissiveIntensity: 0.3,
      transparent: true,
      depthWrite: false,
      roughness: 0.7,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.03;
  mesh.receiveShadow = true;
  return mesh;
}
