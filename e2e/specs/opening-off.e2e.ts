import { $, browser, expect } from "@wdio/globals";

const toggle = 'button[role="switch"]';

describe("opening animation turned off", () => {
  it("shows no overlay on a cold launch", async () => {
    await expect($("button=About")).toBeDisplayed({ wait: 15000 });
    await browser.pause(1500);
    expect(await browser.execute(() => document.querySelectorAll("[data-opening]").length)).toBe(0);
    await expect($(toggle)).toHaveAttribute("aria-checked", "false");
  });

  it("turns back on for the next launch", async () => {
    await $(toggle).click();
    await expect($(toggle)).toHaveAttribute("aria-checked", "true");
  });
});
