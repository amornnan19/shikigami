import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { HITOGATA_PATH, Seal } from "@/features/shikigami/Hitogata";
import { tokenEase, tokenMs } from "@/features/shikigami/motion";
import type { OpeningPlan } from "./api";
import { fibrePaths } from "./fibres";
import { coverScale, HOLD_AT_MS, START, skipDuration, skipsOpening, step } from "./machine";
import { fullTimeline, reducedTimeline, type Timeline } from "./timeline";

const STROKE =
  "M318 430C322 419 338 416 356 419C450 425 560 421 660 420C760 419 860 418 930 421C946 422 958 424 962 427C950 430 936 431 920 432C840 434 760 434 660 434C560 435 450 440 360 441C336 442 320 438 318 430Z";

function Figure({ className, color }: { className: string; color: string }) {
  return (
    <div
      className={`op-fig ${className}`}
      style={{ "--c": `var(${color})` } as React.CSSProperties}
    >
      <svg viewBox="0 0 48 64" aria-hidden="true">
        <use href="#op-hg" />
      </svg>
    </div>
  );
}

function Wordmark({ sealed }: { sealed: boolean }) {
  return (
    <div className="op-wm">
      <span className="op-sealbox">
        {sealed && (
          <>
            <svg className="op-halo" viewBox="0 0 80 80" aria-hidden="true">
              <defs>
                <filter id="op-spread" x="-20%" y="-20%" width="140%" height="140%">
                  <feMorphology in="SourceGraphic" operator="dilate" radius="1.5" result="d" />
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency=".35"
                    numOctaves="2"
                    seed="3"
                    result="n"
                  />
                  <feDisplacementMap
                    in="d"
                    in2="n"
                    scale="6"
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="m"
                  />
                  <feGaussianBlur in="m" stdDeviation="1.4" />
                </filter>
              </defs>
              <rect x="10" y="10" width="60" height="60" rx="8" filter="url(#op-spread)" />
            </svg>
            <span className="op-ring" />
          </>
        )}
        <Seal className="op-seal" />
      </span>
      <span className="op-words">
        <span className="k">式神</span>
        <span className="l">Shikigami</span>
      </span>
    </div>
  );
}

function Defs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="op-fold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="48" y2="0">
          <stop offset="0" style={{ stopColor: "var(--fold-hi)" }} stopOpacity="0.1" />
          <stop offset="0.5" style={{ stopColor: "var(--fold-hi)" }} stopOpacity="0" />
          <stop offset="0.5" style={{ stopColor: "var(--fold-lo)" }} stopOpacity="0.13" />
          <stop offset="1" style={{ stopColor: "var(--fold-lo)" }} stopOpacity="0.2" />
        </linearGradient>
        <path id="op-hg-path" d={HITOGATA_PATH} />
        <symbol id="op-hg" viewBox="0 0 48 64">
          <use href="#op-hg-path" fill="currentColor" />
          <use href="#op-hg-path" fill="url(#op-fold)" />
        </symbol>
      </defs>
    </svg>
  );
}

function Sheet() {
  const fibres = useMemo(fibrePaths, []);
  return (
    <div className="op-sheet">
      <div className="op-paper">
        <svg className="op-fibres" viewBox="0 0 1280 800" aria-hidden="true">
          <path d={fibres.thin} />
          <path className="thick" d={fibres.thick} />
        </svg>
        <div className="op-glint" aria-hidden="true">
          <svg className="op-fibres" viewBox="0 0 1280 800" aria-hidden="true">
            <path d={fibres.thin} />
            <path className="thick" d={fibres.thick} />
          </svg>
        </div>
      </div>
      <svg className="op-brush" viewBox="310 395 660 70" aria-hidden="true">
        <defs>
          <filter id="op-rough" x="-2%" y="-40%" width="104%" height="180%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".7"
              numOctaves="2"
              seed="11"
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="2.6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="op-bleed-f" x="-4%" y="-80%" width="108%" height="260%">
            <feMorphology in="SourceGraphic" operator="dilate" radius="2.5" result="d" />
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".9 .25"
              numOctaves="2"
              seed="4"
              result="n"
            />
            <feDisplacementMap
              in="d"
              in2="n"
              scale="7"
              xChannelSelector="R"
              yChannelSelector="G"
              result="m"
            />
            <feGaussianBlur in="m" stdDeviation="1.8" />
          </filter>
        </defs>
        <path className="op-bleed" filter="url(#op-bleed-f)" d={STROKE} />
        <path className="op-ink" filter="url(#op-rough)" d={STROKE} />
        <path className="op-dry" strokeWidth=".9" d="M690 425.5C770 425 850 424.2 925 424.6" />
        <path className="op-dry" strokeWidth="1.1" d="M650 430.2C740 430.5 820 430.8 905 430.6" />
        <path className="op-dry" strokeWidth=".7" d="M770 427.8C830 427.4 880 427.4 940 427.2" />
      </svg>
      <Figure className="op-k3" color="--a-fuji" />
      <Figure className="op-k4" color="--a-sabi" />
      <Figure className="op-k1" color="--a-matcha" />
      <Figure className="op-k2" color="--a-kincha" />
      <div className="op-fig op-hero">
        <svg viewBox="0 0 48 64" aria-hidden="true">
          <g className="op-hero-fill">
            <use href="#op-hg" />
          </g>
          <path className="op-cut" pathLength="100" d={HITOGATA_PATH} />
        </svg>
      </div>
      <Wordmark sealed />
    </div>
  );
}

function Still() {
  return (
    <div className="op-still">
      <Wordmark sealed={false} />
    </div>
  );
}

function OpeningLayer({ plan, ready }: { plan: OpeningPlan; ready: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timeline = useRef<Timeline | null>(null);
  const [state, dispatch] = useReducer(step, START);
  const [scale, setScale] = useState(() => coverScale(window.innerWidth, window.innerHeight));
  const holdAt = plan.reduced ? 0 : HOLD_AT_MS;

  useEffect(() => {
    const onResize = () => setScale(coverScale(window.innerWidth, window.innerHeight));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const built = plan.reduced ? reducedTimeline(root) : fullTimeline(root);
    timeline.current = built;
    const [main] = built.anims;
    if (main) main.onfinish = () => dispatch("finished");
    if (built.probe) {
      built.probe.onfinish = () => dispatch("reached-hold");
      built.probe.play();
      for (const animation of built.anims) animation.play();
    } else {
      dispatch("reached-hold");
    }
    return () => {
      built.probe?.cancel();
      for (const animation of built.anims) animation.cancel();
      timeline.current = null;
    };
  }, [plan.reduced]);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => dispatch("ready"), plan.holdMs);
    return () => window.clearTimeout(timer);
  }, [ready, plan.holdMs]);

  useEffect(() => {
    const built = timeline.current;
    if (!built) return;
    if (state.phase === "holding") {
      for (const animation of built.anims) {
        animation.pause();
        animation.currentTime = holdAt;
      }
    } else if (state.phase === "playing" && state.ready) {
      for (const animation of built.anims) animation.play();
    }
  }, [state.phase, state.ready, holdAt]);

  useEffect(() => {
    if (state.phase !== "skipping") return;
    const root = rootRef.current;
    const built = timeline.current;
    if (!root || !built) {
      dispatch("finished");
      return;
    }
    const at = Number(built.anims[0]?.currentTime ?? 0);
    const duration = plan.reduced ? 0 : skipDuration(tokenMs("--m-dur-stroke"), at, built.total);
    if (duration <= 0) {
      dispatch("finished");
      return;
    }
    const lift = root.animate(
      [
        { opacity: 1, transform: "translateY(0px) scale(1)" },
        { opacity: 0, transform: "translateY(-14px) scale(1.015)" },
      ],
      { duration, easing: tokenEase("--m-ease-lift"), fill: "forwards" },
    );
    lift.onfinish = () => dispatch("finished");
    return () => lift.cancel();
  }, [state.phase, plan.reduced]);

  useEffect(() => {
    if (state.phase === "done") return;
    const skip = () => {
      for (const animation of timeline.current?.anims ?? []) animation.pause();
      dispatch("skip");
    };
    const onKey = (event: KeyboardEvent) => {
      if (!skipsOpening(event)) return;
      event.preventDefault();
      event.stopPropagation();
      skip();
    };
    const root = rootRef.current;
    window.addEventListener("keydown", onKey, true);
    root?.addEventListener("click", skip);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      root?.removeEventListener("click", skip);
    };
  }, [state.phase]);

  if (state.phase === "done") return null;
  return (
    <div ref={rootRef} className="op-root" aria-hidden="true" data-opening={state.phase}>
      <Defs />
      <div className="op-fit" style={{ "--op-scale": scale } as React.CSSProperties}>
        {plan.reduced ? <Still /> : <Sheet />}
      </div>
    </div>
  );
}

export function Opening({ plan, ready }: { plan: OpeningPlan; ready: boolean }) {
  if (!plan.play) return null;
  return <OpeningLayer plan={plan} ready={ready} />;
}
