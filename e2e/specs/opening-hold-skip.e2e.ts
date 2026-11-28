import { $, expect } from "@wdio/globals";

describe("skipping while the sheet holds", () => {
  it("lifts at once instead of waiting for the app", async () => {
    await expect($('[data-opening="holding"]')).toExist({ wait: 10000 });
    await $("[data-opening]").click();
    await expect($("[data-opening]")).not.toExist({ wait: 800 });
  });
});
