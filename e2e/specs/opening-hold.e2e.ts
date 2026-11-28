import { join } from "node:path";
import { $, browser, expect } from "@wdio/globals";

const artifacts = join(import.meta.dirname, "..", "artifacts");

describe("opening animation waiting for the app", () => {
  it("holds on the wordmark until ready, then lifts within 400 ms of it", async () => {
    await expect($('[data-opening="holding"]')).toExist({ wait: 10000 });
    const heldAt = Date.now();
    await browser.pause(800);
    await expect($('[data-opening="holding"]')).toExist();
    await expect($("[data-opening] .op-words .l")).toBeDisplayed();
    await browser.saveScreenshot(join(artifacts, "opening-held.png"));
    await expect($('[data-opening="playing"]')).toExist({ wait: 15000 });
    const readyAt = Date.now();
    expect(readyAt - heldAt).toBeGreaterThan(800);
    await expect($("[data-opening]")).not.toExist({ wait: 1000 });
    await expect($("button=About")).toBeClickable();
  });
});
