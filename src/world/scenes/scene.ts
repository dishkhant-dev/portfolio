import type { Group } from "three";
import type { Label } from "../text-mode";

/** What a scene knows in each frame. */
export type Moment = {
  /** From 0 to 1 while the visitor scrolls past the section. */
  t: number;
  seconds: number;
  step: number;
  /** From -1 to 1 across the screen. */
  x: number;
  y: number;
};

/** Where the camera stands: angles in radians, and the size that must fit on the screen. */
export type View = {
  target: [x: number, y: number, z: number];
  size: [width: number, height: number];
  yaw: number;
  pitch: number;
};

export type Model = {
  group: Group;
  /** Moves the parts, and says where to look from. */
  update(now: Moment): View;
  labels?: Label[];
};

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
