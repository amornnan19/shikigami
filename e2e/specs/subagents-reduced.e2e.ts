import { join } from "node:path";
import { $, $$, browser, expect } from "@wdio/globals";

const artifacts = join(import.meta.dirname, "..", "artifacts");
const agentView = 'section[aria-label="Shikigami"]';
const messageBox = 'textarea[aria-label="Message"]';

describe("subagents under reduced motion", () => {
  it("shows a static stacked badge with the count instead of moving figures", async () => {
    await $("button=New shikigami").click();
    await $("#agent-name").setValue("Ada");
    await $("button=Create").click();
    await expect($(`${agentView} h2`)).toHaveText("Ada");
    await $(messageBox).setValue("run subagents");
    await browser.keys("Enter");
    const badge = `${agentView} header [data-figure-badge]`;
    await expect($(badge)).toBeDisplayed({ wait: 20000 });
    await expect($(badge)).toHaveAttribute("aria-label", "2 paper figures out");
    await expect($(badge)).toHaveText("2");
    expect(await $$(`${agentView} [data-figure]`)).toHaveLength(0);
    expect(await $$(`${agentView} .paper-figure`)).toHaveLength(0);
    await browser.pause(700);
    await expect($(`${agentView} header [data-figure-state]`)).toHaveAttribute(
      "data-figure-state",
      "tool",
    );
    await expect($(`${agentView} header [data-mark="enso"]`)).toExist();
    expect(await browser.execute(() => document.getAnimations().length)).toBe(0);
    await browser.saveScreenshot(join(artifacts, "figure-reduced-motion-tool.png"));
    await browser.execute(() => {
      const scroller = document.querySelector('section[aria-label="Shikigami"] .overflow-y-auto');
      if (scroller) scroller.scrollTop = 0;
    });
    await browser.saveScreenshot(join(artifacts, "subagents-reduced-motion.png"));
    await expect($(`${agentView} article`)).toHaveText(
      expect.stringContaining("The scan is done, the outline failed."),
      { wait: 30000 },
    );
    await expect($(badge)).not.toBeDisplayed();
    await expect($(`${agentView} header [data-figure-state]`)).toHaveAttribute(
      "data-figure-state",
      "done",
    );
    expect(await browser.execute(() => document.getAnimations().length)).toBe(0);
    await browser.saveScreenshot(join(artifacts, "figure-reduced-motion-done.png"));
  });
});
