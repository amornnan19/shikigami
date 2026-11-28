import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  CREASES,
  DROPS,
  LOOPS,
  ONE_SHOT,
  PARTS,
  PATH,
  type Part,
  POSES,
  transformOf,
} from "./figure-motion";
import { tokenEase, tokenMs, useReducedMotion } from "./motion";
import type { FigureState } from "./state";

function Shape({
  part,
  state,
  gradient,
}: {
  part: Exclude<Part, "all">;
  state: FigureState;
  gradient: string;
}) {
  const crease = CREASES[part];
  return (
    <g className="P" data-p={part} style={{ transform: transformOf(part, POSES[state][part]) }}>
      <g className="L" data-p={part}>
        <path d={PATH[part]} fill="currentColor" />
        <path d={PATH[part]} fill={`url(#${gradient})`} />
        {crease && <path className="crease" d={crease} />}
        {part === "armR" && (
          <g className="brush" transform="rotate(-28 44.5 25)">
            <path className="brush-stick" d="M44.5 12.5V30" />
            <path
              className="brush-tuft"
              d="M43.1 29.5H45.9Q46.3 33.6 44.5 37.2Q42.7 33.6 43.1 29.5Z"
            />
          </g>
        )}
      </g>
    </g>
  );
}

export function Figure({ state, className }: { state: FigureState; className?: string }) {
  const root = useRef<SVGSVGElement>(null);
  const running = useRef<Animation[]>([]);
  const mounted = useRef(false);
  const reduced = useReducedMotion();
  const gradient = `fold-${useId().replaceAll(":", "")}`;

  useLayoutEffect(() => {
    const svg = root.current;
    if (!svg) return;
    const layer = (part: Part) => svg.querySelector<SVGGElement>(`.L[data-p="${part}"]`);
    const carried = new Map<Part, string>();
    if (mounted.current && !reduced) {
      for (const part of PARTS) {
        const element = layer(part);
        if (element) carried.set(part, getComputedStyle(element).transform);
      }
    }
    mounted.current = true;
    for (const animation of running.current) animation.cancel();
    running.current = [];
    if (reduced || typeof svg.animate !== "function") return;
    const settle = tokenMs("--m-dur-settle");
    const settleEase = tokenEase("--m-ease-settle");
    const iterations = ONE_SHOT.includes(state) ? 1 : Number.POSITIVE_INFINITY;
    for (const loop of LOOPS[state]) {
      const element = layer(loop.p);
      if (!element) continue;
      const frames = loop.k.map((frame) => ({
        transform: transformOf(loop.p, frame),
        easing: tokenEase(`--m-ease-${frame.e ?? "paper"}`),
        ...(frame.o === undefined ? {} : { offset: frame.o }),
      }));
      running.current.push(
        element.animate(frames, {
          duration: tokenMs(`--m-dur-${loop.d}`),
          iterations,
          delay: settle,
          iterationStart: loop.ph ?? 0,
        }),
      );
    }
    if (state === "failed") {
      for (const crease of svg.querySelectorAll<SVGPathElement>(".crease")) {
        running.current.push(
          crease.animate(
            [
              { opacity: 0, easing: tokenEase("--m-ease-ink") },
              { offset: 0.12, opacity: 0.9 },
              { offset: 0.4, opacity: 0.9, easing: settleEase },
              { offset: 0.78, opacity: 0 },
              { opacity: 0 },
            ],
            { duration: tokenMs("--m-dur-crumple"), iterations, delay: settle },
          ),
        );
      }
    }
    if (state === "thinking") {
      svg.querySelectorAll<SVGCircleElement>(".drop").forEach((drop, index) => {
        running.current.push(
          drop.animate(
            [
              { transform: "translate(0px,0px)", opacity: 0, easing: tokenEase("--m-ease-ink") },
              { offset: 0.25, transform: "translate(0.4px,-3.5px)", opacity: 0.8 },
              {
                offset: 0.7,
                transform: "translate(1.2px,-10px)",
                opacity: 0.45,
                easing: tokenEase("--m-ease-lift"),
              },
              { transform: "translate(1.6px,-14px)", opacity: 0 },
            ],
            {
              duration: tokenMs("--m-dur-drift"),
              iterations,
              delay: settle,
              iterationStart: index / 3,
            },
          ),
        );
      });
    }
    for (const [part, from] of carried) {
      const element = layer(part);
      if (!element || from === "none") continue;
      running.current.push(
        element.animate([{ transform: from }, { transform: transformOf(part) }], {
          duration: settle,
          easing: settleEase,
        }),
      );
    }
  }, [state, reduced]);

  useEffect(
    () => () => {
      for (const animation of running.current) animation.cancel();
      running.current = [];
    },
    [],
  );

  return (
    <svg
      ref={root}
      data-state={state}
      viewBox="0 0 68 84"
      aria-hidden="true"
      focusable="false"
      className={cn("hgf", className)}
    >
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="48" y2="0">
          <stop offset="0" style={{ stopColor: "var(--fold-hi)" }} stopOpacity="0.1" />
          <stop offset="0.5" style={{ stopColor: "var(--fold-hi)" }} stopOpacity="0" />
          <stop offset="0.5" style={{ stopColor: "var(--fold-lo)" }} stopOpacity="0.13" />
          <stop offset="1" style={{ stopColor: "var(--fold-lo)" }} stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <g transform="translate(10 12)">
        <g className="P" data-p="all" style={{ transform: transformOf("all", POSES[state].all) }}>
          <g className="L" data-p="all">
            <Shape part="armL" state={state} gradient={gradient} />
            <Shape part="body" state={state} gradient={gradient} />
            <Shape part="head" state={state} gradient={gradient} />
            <Shape part="armR" state={state} gradient={gradient} />
          </g>
        </g>
        {DROPS.map((drop) => (
          <circle key={drop.cx} className="drop" cx={drop.cx} cy={drop.cy} r={drop.r} />
        ))}
      </g>
    </svg>
  );
}
