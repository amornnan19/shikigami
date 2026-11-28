import { invoke } from "@tauri-apps/api/core";
import { readReducedMotion } from "@/features/shikigami/motion";

export interface OpeningPlan {
  play: boolean;
  reduced: boolean;
  holdMs: number;
}

export const NO_OPENING: OpeningPlan = { play: false, reduced: false, holdMs: 0 };
export const OPENING_ENABLED_KEY = ["opening-enabled"];

let planned: Promise<OpeningPlan> | null = null;

async function loadPlan(): Promise<OpeningPlan> {
  try {
    const plan = await invoke<{ play: boolean; holdMs: number }>("opening_plan");
    if (!plan.play) return NO_OPENING;
    return { play: true, holdMs: plan.holdMs, reduced: await readReducedMotion() };
  } catch {
    return NO_OPENING;
  }
}

export function loadOpeningPlan() {
  planned ??= loadPlan();
  return planned;
}

export function getOpeningEnabled() {
  return invoke<boolean>("get_opening_enabled");
}

export function setOpeningEnabled(enabled: boolean) {
  return invoke<void>("set_opening_enabled", { enabled });
}
