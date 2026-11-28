import type { FigureState } from "./state";

export type Part = "all" | "armL" | "body" | "head" | "armR";

export const PARTS: Part[] = ["all", "armL", "body", "head", "armR"];

export const ORIGIN: Record<Part, [number, number]> = {
  all: [24, 62],
  body: [24, 62],
  head: [24, 21],
  armL: [17, 25.3],
  armR: [31, 25.3],
};

export const PATH = {
  head: "M21 18.4A8 8 0 1 1 27 18.4L27 23.6L21 23.6Z",
  body: "M17 21.8L31 21.8Q33.6 22 33.6 25L33 29L34 46L36.5 50L33 51L33 62L26.5 62L25 52L24 50.5L23 52L21.5 62L15 62L15 51L11.5 50L14 46L15 29L14.4 25Q14.4 22 17 21.8Z",
  armR: "M31 21.6L43 21L45.5 24.5L43 29L31 29A3.7 3.7 0 0 1 31 21.6Z",
  armL: "M17 21.6L5 21L2.5 24.5L5 29L17 29A3.7 3.7 0 0 0 17 21.6Z",
};

export const CREASES: Partial<Record<Part, string>> = {
  head: "M18.6 7.5L25.5 12.4L21.4 16.2",
  body: "M16.4 31.5L26.2 37.8L19.8 46.5M30.6 32.8L24.6 41.2M29 52.5L31.6 58",
  armL: "M6.5 23L12 27.5",
  armR: "M41 23L36 27.5",
};

export const DROPS = [
  { cx: 36.5, cy: 13, r: 1.5 },
  { cx: 40, cy: 9.5, r: 1.15 },
  { cx: 34.6, cy: 6.5, r: 0.9 },
];

export interface Pose {
  tx?: number;
  ty?: number;
  r?: number;
  sx?: number;
  sy?: number;
}

export interface Keyframe extends Pose {
  o?: number;
  e?: "paper" | "settle" | "ink" | "lift";
}

export interface Loop {
  p: Part;
  d: string;
  k: Keyframe[];
  ph?: number;
}

export function transformOf(part: Part, pose: Pose = {}) {
  const [ox, oy] = ORIGIN[part];
  return `translate(${pose.tx ?? 0}px,${pose.ty ?? 0}px) translate(${ox}px,${oy}px) rotate(${pose.r ?? 0}deg) scale(${pose.sx ?? 1},${pose.sy ?? 1}) translate(${-ox}px,${-oy}px)`;
}

export const POSES: Record<FigureState, Partial<Record<Part, Pose>>> = {
  idle: {},
  thinking: { all: { sx: 0.88 }, head: { r: 7 }, armR: { r: -138, sx: 0.6 }, armL: { r: -8 } },
  writing: { all: { sx: 0.88 }, head: { r: 5 }, armR: { r: 26 }, armL: { r: -12 } },
  tool: { all: { sx: 0.88 }, armR: { r: 30 }, armL: { r: -30 } },
  waiting: { head: { r: -3 }, armL: { r: 72 }, armR: { r: 10 } },
  done: { armR: { r: 40 }, armL: { r: -40 } },
  failed: {},
};

function crumple(pose: Pose): Keyframe[] {
  return [{ e: "ink" }, { o: 0.12, ...pose }, { o: 0.4, e: "settle", ...pose }, { o: 0.78 }, {}];
}

export const LOOPS: Record<FigureState, Loop[]> = {
  idle: [
    { p: "all", d: "sway", k: [{}, { r: 1.6 }, {}, { r: -1.6 }, {}] },
    { p: "head", d: "sway", k: [{}, { r: -1.2 }, {}, { r: 1.2 }, {}] },
    { p: "armL", d: "flutter", k: [{}, { r: 2.5, sy: 0.92 }, { r: -1, sy: 1.03 }, {}] },
    { p: "armR", d: "flutter", k: [{}, { r: -2.5, sy: 0.92 }, { r: 1, sy: 1.03 }, {}], ph: 0.5 },
  ],
  thinking: [
    { p: "head", d: "think", k: [{}, { o: 0.4, r: 4 }, { o: 0.65, r: 4 }, {}] },
    { p: "armR", d: "think", k: [{}, { o: 0.45, r: -4 }, { o: 0.7, r: -4 }, {}] },
    { p: "all", d: "think", k: [{}, { r: -1 }, {}] },
  ],
  writing: [
    { p: "armR", d: "brush", k: [{}, { r: 9 }, {}] },
    { p: "head", d: "brush", k: [{}, { r: 1.5 }, {}] },
  ],
  tool: [
    {
      p: "all",
      d: "work",
      k: [
        {},
        { o: 0.1 },
        { o: 0.35, r: 5, sy: 0.97 },
        { o: 0.72, r: 5, sy: 0.97 },
        { o: 0.92 },
        {},
      ],
    },
    {
      p: "head",
      d: "work",
      k: [{}, { o: 0.1 }, { o: 0.35, r: 6 }, { o: 0.72, r: 6 }, { o: 0.92 }, {}],
    },
    { p: "armR", d: "work", k: [{}, { o: 0.38 }, { o: 0.5, r: -7 }, { o: 0.64 }, {}] },
    { p: "armL", d: "work", k: [{}, { o: 0.38 }, { o: 0.5, r: 5 }, { o: 0.64 }, {}] },
  ],
  waiting: [
    { p: "armL", d: "breath", k: [{}, { r: 5 }, {}] },
    { p: "head", d: "breath", k: [{}, { r: -1.5 }, {}] },
  ],
  done: [
    {
      p: "all",
      d: "bow",
      k: [{}, { o: 0.1 }, { o: 0.34, sy: 0.93 }, { o: 0.52, sy: 0.93 }, { o: 0.76 }, {}],
    },
    {
      p: "head",
      d: "bow",
      k: [
        {},
        { o: 0.1 },
        { o: 0.34, sy: 0.82, ty: 1 },
        { o: 0.52, sy: 0.82, ty: 1 },
        { o: 0.76 },
        {},
      ],
    },
  ],
  failed: [
    { p: "all", d: "crumple", k: crumple({ r: -2, sx: 0.95, sy: 0.93 }) },
    { p: "head", d: "crumple", k: crumple({ r: -10, ty: 1.2 }) },
    { p: "body", d: "crumple", k: crumple({ r: 1.5, sx: 0.96 }) },
    { p: "armL", d: "crumple", k: crumple({ r: -16, sy: 0.85 }) },
    { p: "armR", d: "crumple", k: crumple({ r: 13, sy: 0.85 }) },
  ],
};

export const ONE_SHOT: FigureState[] = ["done", "failed"];
