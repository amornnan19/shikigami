import { $, browser, expect } from "@wdio/globals";

describe("skipping the opening with a click", () => {
  it("lifts the sheet at once and the click does not reach the app", async () => {
    await expect($("[data-opening]")).toExist();
    await $("[data-opening]").click();
    await expect($("[data-opening]")).not.toExist({ wait: 800 });
    await browser.pause(300);
    await expect($('[role="dialog"]')).not.toExist();
    await expect($("button=About")).toBeClickable();
  });
});
