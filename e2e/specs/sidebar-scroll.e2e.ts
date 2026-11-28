import { join } from "node:path";
import { $, $$, browser, expect } from "@wdio/globals";
import { pickedFolder } from "../wdio.shared";

const artifacts = join(import.meta.dirname, "..", "artifacts");
const sidebar = 'aside[aria-label="Shikigami"]';
const scroller = `${sidebar} .overflow-y-auto`;
const groupList = 'section[aria-label="Group chats"]';
const agentView = 'section[aria-label="Shikigami"]';
const groupView = 'section[aria-label="Group"]';
const newGroup = '[role="dialog"]:has(#new-group-description)';
const names = Array.from(
  { length: 20 },
  (_, index) => `Agent ${String(index + 1).padStart(2, "0")}`,
);

async function createAgent(name: string) {
  await $("button=New shikigami").click();
  await $("#agent-name").setValue(name);
  await $("button=Create").click();
  await expect($(`${agentView} h2`)).toHaveText(name);
}

async function createGroup(name: string, lead: string, ...members: string[]) {
  await $("button=New group").click();
  await expect($(newGroup)).toBeDisplayed();
  await $("#group-name").setValue(name);
  await $("button=Choose folder…").click();
  await expect($("#group-folder-path")).toHaveText(pickedFolder);
  for (const member of members) {
    await $(newGroup).$(`label*=${member}`).click();
  }
  await $("#group-lead").click();
  await $(`[role="option"]=${lead}`).click();
  await $("button=Create").click();
  await expect($(`${groupView} h2`)).toHaveText(name);
}

describe("the sidebar with many shikigami", () => {
  before(async () => {
    for (const name of names) await createAgent(name);
    await createGroup("Release crew", "Agent 01", "Agent 01", "Agent 02");
    await createGroup("Docs room", "Agent 02", "Agent 01", "Agent 02");
  });

  it("scrolls as one container", async () => {
    const size = await browser.execute((selector: string) => {
      const element = document.querySelector(selector);
      return element
        ? { scroll: element.scrollHeight, client: element.clientHeight, view: window.innerHeight }
        : null;
    }, scroller);
    expect(size).not.toBeNull();
    expect(size?.scroll).toBeGreaterThan(size?.client ?? 0);
    expect(size?.view).toBeLessThanOrEqual(608);
    const containers = await $$(scroller);
    expect(containers).toHaveLength(1);
  });

  it("keeps every group row reachable", async () => {
    await browser.execute((selector: string) => {
      const element = document.querySelector(selector);
      if (element) element.scrollTop = element.scrollHeight;
    }, scroller);
    for (const name of ["Release crew", "Docs room"]) {
      await expect($(groupList).$(`button*=${name}`)).toBeDisplayedInViewport();
      const hit = await browser.execute(
        (selector: string, label: string) => {
          const rows = Array.from(document.querySelectorAll(`${selector} button`));
          const target = rows.find((button) => button.textContent?.includes(label));
          if (!target) return false;
          const box = target.getBoundingClientRect();
          const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return box.bottom <= window.innerHeight && target.contains(top);
        },
        groupList,
        name,
      );
      expect(hit).toBe(true);
    }
    await browser.saveScreenshot(join(artifacts, "sidebar-many-shikigami.png"));
    await $(groupList).$("button*=Docs room").click();
    await expect($(`${groupView} h2`)).toHaveText("Docs room");
  });
});
