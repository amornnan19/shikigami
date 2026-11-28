import { join } from "node:path";
import { $, browser, expect } from "@wdio/globals";
import { approvalStream } from "../approval-stream";
import { scriptFakeStream } from "../fake-providers";
import { pickedFolder } from "../wdio.shared";

const theme = process.env.SHIKIGAMI_E2E_THEME === "dark" ? "dark" : "light";
const artifacts = join(import.meta.dirname, "..", "artifacts");
const sidebar = 'aside[aria-label="Shikigami"]';
const agentView = 'section[aria-label="Shikigami"]';
const groupView = 'section[aria-label="Group"]';
const settings = '[role="dialog"]:has(#agent-settings-description)';
const editor = '[role="dialog"]:has(#routine-editor-description)';
const newAgent = '[role="dialog"]:has(#agent-name)';
const newGroup = '[role="dialog"]:has(#new-group-description)';
const messageBox = 'textarea[aria-label="Message"]';
const card = 'section[aria-label="Approval request"]';
const paper = { light: "rgb(242, 236, 223)", dark: "rgb(19, 21, 30)" };

async function shot(name: string) {
  const background = await browser.execute(() => getComputedStyle(document.body).backgroundColor);
  expect(background).toBe(paper[theme]);
  await browser.saveScreenshot(join(artifacts, `theme-${theme}-${name}.png`));
}

async function createAgent(name: string, color: string) {
  await $("button=New shikigami").click();
  await $("#agent-name").setValue(name);
  await $(`[role="radio"][aria-label="${color}"]`).click();
  if (name === "Tsubame") await shot("new-shikigami");
  await $("button=Create").click();
  await expect($(`${agentView} h2`)).toHaveText(name);
  await expect($(newAgent)).not.toExist();
}

async function send(view: string, text: string) {
  await $(`${view} ${messageBox}`).setValue(text);
  await browser.keys("Enter");
  await expect($(`${view} ${messageBox}`)).toHaveValue("");
}

async function turnEnded(view: string) {
  await expect($(`${view} ${messageBox}`)).toHaveAttribute("placeholder", "Message", {
    wait: 20000,
  });
}

async function scrollToEnd(view: string) {
  await browser.execute((selector: string) => {
    const scroller = document.querySelector(`${selector} .overflow-y-auto`);
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, view);
}

describe(`theme ${theme}`, () => {
  before(() => {
    scriptFakeStream(
      2,
      approvalStream([
        { tool: "Bash", input: { command: "bun run test", description: "Run the tests" } },
      ]),
    );
  });

  it("follows the forced appearance", async () => {
    const state = await browser.execute(() => ({
      dark: window.matchMedia("(prefers-color-scheme: dark)").matches,
      background: getComputedStyle(document.body).backgroundColor,
      heading: getComputedStyle(document.querySelector("h1") ?? document.body).fontFamily,
    }));
    expect(state.dark).toBe(theme === "dark");
    expect(state.background).toBe(paper[theme]);
    expect(state.heading).toContain("Shippori Mincho");
    await expect($("h1")).toHaveText("Shikigami");
    await shot("home");
  });

  it("shows the sidebar with two shikigami", async () => {
    await createAgent("Tsubame", "Ai");
    await createAgent("Hotaru", "Kincha");
    await $(sidebar).$("button*=Tsubame").click();
    await expect($(`${agentView} h2`)).toHaveText("Tsubame");
    await shot("sidebar");
  });

  it("shows a chat with steps", async () => {
    await send(agentView, "List the files in your folder");
    await turnEnded(agentView);
    const toggle = $(`${agentView} article:nth-of-type(1)`).$("button=2 steps");
    await toggle.waitForExist();
    await toggle.click();
    await scrollToEnd(agentView);
    await shot("chat-steps");
  });

  it("shows an approval card", async () => {
    await send(agentView, "Please run the tests");
    const open = $(`${agentView} ${card}`);
    await expect(open).toBeDisplayed({ wait: 20000 });
    await scrollToEnd(agentView);
    await shot("chat-approval");
    await open.$("button=Allow once").click();
    await expect(open).toHaveText(expect.stringContaining("Allowed"));
    await turnEnded(agentView);
  });

  it("shows a group chat", async () => {
    await $("button=New group").click();
    await expect($(newGroup)).toBeDisplayed();
    await $("#group-name").setValue("Team");
    await $("button=Choose folder…").click();
    await expect($("#group-folder-path")).toHaveText(pickedFolder);
    await $(newGroup).$("label*=Tsubame").click();
    await $(newGroup).$("label*=Hotaru").click();
    await $("#group-lead").click();
    await $('[role="option"]=Tsubame').click();
    await shot("new-group");
    await $("button=Create").click();
    await expect($(`${groupView} h2`)).toHaveText("Team");
    await send(groupView, "Reply with the word pong");
    await turnEnded(groupView);
    await shot("group");
  });

  it("shows the settings and the routines", async () => {
    await $(sidebar).$("button*=Tsubame").click();
    await expect($(`${agentView} h2`)).toHaveText("Tsubame");
    await $('button[aria-label="Shikigami settings"]').click();
    await expect($(settings)).toBeDisplayed();
    await shot("settings");
    await $("button=New routine").click();
    await expect($(editor)).toBeDisplayed();
    await $("#routine-name").setValue("Morning check");
    await $("#routine-task").setValue("Summarise what changed overnight.");
    await shot("routine-editor");
    await $("button=Save routine").click();
    await expect($(editor)).not.toExist();
    await browser.execute(() => {
      document
        .querySelector('[role="dialog"] section[aria-label="Routines"]')
        ?.scrollIntoView({ block: "start" });
    });
    await expect($(`${settings} li[data-routine="Morning check"]`)).toBeDisplayed();
    await shot("routines");
  });
});
