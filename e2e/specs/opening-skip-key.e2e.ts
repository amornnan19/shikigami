import { $, browser, expect } from "@wdio/globals";

describe("skipping the opening with a key", () => {
  it("lifts the sheet at once and leaves keyboard focus alone", async () => {
    await expect($("[data-opening]")).toExist();
    const before = await browser.execute(() => document.activeElement?.tagName);
    await browser.keys("a");
    await expect($("[data-opening]")).not.toExist({ wait: 800 });
    await browser.pause(300);
    await expect($('[role="dialog"]')).not.toExist();
    expect(await browser.execute(() => document.activeElement?.tagName)).toBe(before);
    await expect($("button=About")).toBeClickable();
  });
});
