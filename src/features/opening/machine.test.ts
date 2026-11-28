import { describe, expect, it } from "vitest";
import { fibrePaths } from "./fibres";
import {
  coverScale,
  type OpeningEvent,
  type OpeningState,
  START,
  skipDuration,
  skipsOpening,
  step,
} from "./machine";

function run(events: OpeningEvent[], from: OpeningState = START) {
  return events.reduce(step, from);
}

describe("opening state machine", () => {
  it("holds at the end of the seal beat when the app is not ready", () => {
    expect(run(["reached-hold"])).toEqual({ phase: "holding", ready: false });
  });

  it("goes straight on to the lift when the app is ready before the hold point", () => {
    expect(run(["ready", "reached-hold"])).toEqual({ phase: "playing", ready: true });
  });

  it("resumes the lift when the app becomes ready during the hold", () => {
    expect(run(["reached-hold", "ready"])).toEqual({ phase: "playing", ready: true });
  });

  it("remembers readiness that arrives while the opening is still playing", () => {
    expect(run(["ready"])).toEqual({ phase: "playing", ready: true });
  });

  it("finishes when the timeline ends", () => {
    expect(run(["ready", "reached-hold", "finished"]).phase).toBe("done");
  });

  it("skips from the start, the middle of the timeline and the hold", () => {
    expect(run(["skip"]).phase).toBe("skipping");
    expect(run(["ready", "skip"]).phase).toBe("skipping");
    expect(run(["reached-hold", "skip"]).phase).toBe("skipping");
  });

  it("does not leave a skip when readiness or the hold point arrives later", () => {
    expect(run(["skip", "ready"]).phase).toBe("skipping");
    expect(run(["skip", "reached-hold"]).phase).toBe("skipping");
    expect(run(["skip", "skip"]).phase).toBe("skipping");
  });

  it("ends a skip when the lift finishes", () => {
    expect(run(["reached-hold", "skip", "finished"]).phase).toBe("done");
  });

  it("stays done whatever arrives afterwards", () => {
    const done = run(["finished"]);
    for (const event of ["ready", "reached-hold", "skip", "finished"] as const) {
      expect(step(done, event)).toBe(done);
    }
  });
});

describe("opening helpers", () => {
  it("lets a skip take the stroke duration, or what is left if that is less", () => {
    expect(skipDuration(200, 500, 2500)).toBe(200);
    expect(skipDuration(200, 2100, 2500)).toBe(200);
    expect(skipDuration(200, 2400, 2500)).toBe(100);
    expect(skipDuration(200, 2500, 2500)).toBe(0);
  });

  it("scales the 1280 by 800 sheet to cover the window", () => {
    expect(coverScale(1280, 800)).toBe(1);
    expect(coverScale(960, 640)).toBe(0.8);
    expect(coverScale(2560, 1000)).toBe(2);
  });

  it("skips on a plain key but not on a modifier, Tab or a shortcut", () => {
    const key = (name: string, extra: object = {}) => ({
      key: name,
      metaKey: false,
      ctrlKey: false,
      altKey: false,
      ...extra,
    });
    expect(skipsOpening(key("a"))).toBe(true);
    expect(skipsOpening(key("Enter"))).toBe(true);
    expect(skipsOpening(key("Escape"))).toBe(true);
    expect(skipsOpening(key("Tab"))).toBe(false);
    expect(skipsOpening(key("Shift"))).toBe(false);
    expect(skipsOpening(key("q", { metaKey: true }))).toBe(false);
    expect(skipsOpening(key("c", { ctrlKey: true }))).toBe(false);
  });

  it("draws the same fibres every time", () => {
    const first = fibrePaths();
    expect(fibrePaths()).toEqual(first);
    expect(first.thin.startsWith("M")).toBe(true);
    expect(first.thick.startsWith("M")).toBe(true);
  });
});
