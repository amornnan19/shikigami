export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 800;
export const HOLD_AT_MS = 2100;

export type Phase = "playing" | "holding" | "skipping" | "done";
export type OpeningEvent = "ready" | "reached-hold" | "skip" | "finished";

export interface OpeningState {
  phase: Phase;
  ready: boolean;
}

export const START: OpeningState = { phase: "playing", ready: false };

export function step(state: OpeningState, event: OpeningEvent): OpeningState {
  if (state.phase === "done") return state;
  if (event === "skip") {
    return state.phase === "skipping" ? state : { ...state, phase: "skipping" };
  }
  if (event === "finished") return { ...state, phase: "done" };
  if (state.phase === "skipping") return state;
  if (event === "ready") {
    return { phase: state.phase === "holding" ? "playing" : state.phase, ready: true };
  }
  if (state.phase === "playing" && !state.ready) return { ...state, phase: "holding" };
  return state;
}

export function skipDuration(strokeMs: number, at: number, total: number) {
  return Math.max(0, Math.min(strokeMs, total - at));
}

export function coverScale(width: number, height: number) {
  return Math.max(width / STAGE_WIDTH, height / STAGE_HEIGHT);
}

const MODIFIER_KEYS = ["Shift", "Meta", "Control", "Alt", "CapsLock", "Tab"];

export function skipsOpening(event: {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
}) {
  return !(event.metaKey || event.ctrlKey || event.altKey || MODIFIER_KEYS.includes(event.key));
}
