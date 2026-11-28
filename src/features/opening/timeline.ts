import { tokenEase, tokenMs } from "@/features/shikigami/motion";
import { HOLD_AT_MS } from "./machine";

type Stop = [at: number, frame: Keyframe, easing?: string];

export interface Timeline {
  total: number;
  anims: Animation[];
  probe: Animation | null;
}

function builder(root: ParentNode, total: number) {
  const anims: Animation[] = [];
  const add = (selector: string, stops: Stop[]) => {
    const element = root.querySelector(selector);
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (!element || !first || !last) return;
    const frames: Keyframe[] = [{ offset: 0, ...first[1] }];
    for (const [at, frame, easing] of stops) {
      frames.push({
        offset: at / total,
        ...frame,
        ...(easing ? { easing: tokenEase(`--m-ease-${easing}`) } : {}),
      });
    }
    frames.push({ offset: 1, ...last[1] });
    const animation = element.animate(frames, { duration: total, fill: "both" });
    animation.pause();
    anims.push(animation);
  };
  return { anims, add };
}

function kin(x: number, y: number, rotate: number) {
  return `translate(${x}px,${y}px) rotate(${rotate}deg) scale(.62)`;
}

export function fullTimeline(root: ParentNode): Timeline {
  const total = tokenMs("--m-dur-open") || 2500;
  const { anims, add } = builder(root, total);
  add(".op-paper", [
    [0, { opacity: 0 }, "settle"],
    [450, { opacity: 1 }],
  ]);
  add(".op-glint", [
    [150, { transform: "translateX(-520px)" }, "paper"],
    [650, { transform: "translateX(1280px)" }],
  ]);
  add(".op-glint .op-fibres", [
    [150, { transform: "translateX(520px)" }, "paper"],
    [650, { transform: "translateX(-1280px)" }],
  ]);
  add(".op-brush", [
    [600, { clipPath: "inset(0 100% 0 0)" }, "ink"],
    [1000, { clipPath: "inset(0 0% 0 0)" }],
  ]);
  add(".op-bleed", [
    [800, { opacity: 0, transform: "scale(1, .9)" }, "settle"],
    [1200, { opacity: 0.34, transform: "scale(1, 1.12)" }],
  ]);
  add(".op-cut", [
    [1100, { strokeDashoffset: 100, opacity: 1 }, "paper"],
    [1350, { strokeDashoffset: 0, opacity: 1 }],
    [1450, { strokeDashoffset: 0, opacity: 1 }, "settle"],
    [1650, { strokeDashoffset: 0, opacity: 0 }],
  ]);
  add(".op-hero-fill", [
    [1300, { opacity: 0 }, "settle"],
    [1480, { opacity: 1 }],
  ]);
  add(".op-hero", [
    [1300, { transform: "translateY(-56px) rotate(-90deg) scale(1, 1)" }, "paper"],
    [1480, { transform: "translateY(-12px) rotate(-24deg) scale(.88, 1.03)" }, "settle"],
    [1600, { transform: "translateY(0px) rotate(0deg) scale(1, 1)" }],
  ]);
  const kins: [string, number, number, number][] = [
    [".op-k1", -150, 1560, 1840],
    [".op-k2", 150, 1560, 1840],
    [".op-k3", -262, 1590, 1860],
    [".op-k4", 262, 1590, 1860],
  ];
  for (const [selector, drift, from, to] of kins) {
    const tilt = drift < 0 ? -4 : 4;
    add(selector, [
      [from, { opacity: 0, transform: kin(0, 0, 0) }, "settle"],
      [from + 110, { opacity: 1, transform: kin(drift * 0.3, -8, tilt) }, "settle"],
      [to, { opacity: 1, transform: kin(drift, 0, 0) }],
    ]);
  }
  add(".op-sheet .op-seal", [
    [1800, { opacity: 0, transform: "translateY(-10px) scale(1.28)" }, "lift"],
    [1900, { opacity: 1, transform: "translateY(0px) scale(.93)" }, "settle"],
    [1980, { opacity: 1, transform: "translateY(0px) scale(1)" }],
  ]);
  add(".op-ring", [
    [1899, { opacity: 0, transform: "scale(1)" }],
    [1900, { opacity: 0.6, transform: "scale(1)" }, "ink"],
    [2150, { opacity: 0, transform: "scale(1.65)" }],
  ]);
  add(".op-halo", [
    [1900, { opacity: 0, transform: "scale(.86)" }, "ink"],
    [2100, { opacity: 0.3, transform: "scale(1)" }],
  ]);
  add(".op-sheet .op-words", [
    [1900, { opacity: 0, transform: "scale(.985)" }, "ink"],
    [2100, { opacity: 1, transform: "scale(1)" }],
  ]);
  add(".op-sheet", [
    [
      2100,
      { opacity: 1, transform: "perspective(1400px) translateY(0px) rotateX(0deg) scale(1)" },
      "lift",
    ],
    [
      2500,
      {
        opacity: 0,
        transform: "perspective(1400px) translateY(-28px) rotateX(10deg) scale(1.035)",
      },
    ],
  ]);
  const probe = new Animation(new KeyframeEffect(null, null, { duration: HOLD_AT_MS }));
  return { total, anims, probe };
}

export function reducedTimeline(root: ParentNode): Timeline {
  const total = tokenMs("--m-dur-open-reduce") || 300;
  const { anims, add } = builder(root, total);
  add(".op-still", [
    [0, { opacity: 1 }, "paper"],
    [total, { opacity: 0 }],
  ]);
  return { total, anims, probe: null };
}
