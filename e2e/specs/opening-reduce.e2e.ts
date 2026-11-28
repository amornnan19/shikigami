import { join } from "node:path";
import { $, browser, expect } from "@wdio/globals";

const artifacts = join(import.meta.dirname, "..", "artifacts");

describe("opening animation with Reduce motion", () => {
  it("shows only the still wordmark and a fade", async () => {
    await expect($("[data-opening] .op-still")).toExist();
    await expect($("[data-opening] .op-words .l")).toHaveText("Shikigami");
    for (const moving of [".op-sheet", ".op-brush", ".op-hero", ".op-ring", ".op-glint"]) {
      expect(
        await browser.execute(
          (selector) => document.querySelectorAll(`[data-opening] ${selector}`).length,
          moving,
        ),
      ).toBe(0);
    }
    const durations = await browser.execute(() =>
      document
        .getAnimations()
        .filter((animation) => {
          const target = (animation.effect as KeyframeEffect | null)?.target;
          return target instanceof Element && target.closest("[data-opening]") !== null;
        })
        .map((animation) => animation.effect?.getTiming().duration),
    );
    expect(durations).toEqual([300]);
    await browser.saveScreenshot(join(artifacts, "opening-reduced.png"));
  });

  it("fades out and leaves the app usable", async () => {
    await expect($("[data-opening]")).not.toExist({ wait: 15000 });
    await expect($("button=About")).toBeClickable();
  });
});
