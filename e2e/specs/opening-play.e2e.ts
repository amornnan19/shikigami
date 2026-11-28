import { join } from "node:path";
import { $, browser, expect } from "@wdio/globals";

const artifacts = join(import.meta.dirname, "..", "artifacts");
const overlay = "[data-opening]";
const toggle = 'button[role="switch"]';

describe("opening animation", () => {
  it("plays over the app and holds on the stamped wordmark until the app is ready", async () => {
    await expect($(overlay)).toExist();
    await expect($(`${overlay} .op-sheet`)).toExist();
    await expect($(`${overlay} .op-brush`)).toExist();
    await expect($('[data-opening="holding"]')).toExist({ wait: 10000 });
    await expect($(`${overlay} .op-words .l`)).toHaveText("Shikigami");
    await browser.saveScreenshot(join(artifacts, "opening-hold.png"));
  });

  it("lifts away and leaves the app usable", async () => {
    await expect($(overlay)).not.toExist({ wait: 25000 });
    await $("button=About").click();
    await expect($('[role="dialog"]:has(#about-description)')).toBeDisplayed();
    await browser.keys("Escape");
    await expect($('[role="dialog"]:has(#about-description)')).not.toExist();
  });

  it("does not play again when the page reloads", async () => {
    await browser.execute(() => {
      document.documentElement.dataset.beforeReload = "1";
      window.location.reload();
    });
    await browser.waitUntil(
      () => browser.execute(() => document.documentElement.dataset.beforeReload === undefined),
      { timeout: 15000, timeoutMsg: "the page did not reload" },
    );
    await expect($("button=About")).toBeDisplayed({ wait: 15000 });
    await browser.pause(1500);
    await browser.saveScreenshot(join(artifacts, "opening-reloaded.png"));
    expect(await browser.execute(() => document.querySelectorAll("[data-opening]").length)).toBe(0);
  });

  it("offers the setting on the home screen and turns it off", async () => {
    await expect($(toggle)).toHaveAttribute("aria-checked", "true");
    await expect($('label[for="opening-toggle"]')).toHaveText("Play the opening animation");
    await $(toggle).click();
    await expect($(toggle)).toHaveAttribute("aria-checked", "false");
    await browser.saveScreenshot(join(artifacts, "opening-setting-off.png"));
  });
});
