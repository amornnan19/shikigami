import { readFileSync } from "node:fs";
import { join } from "node:path";
import { $, $$, browser, expect } from "@wdio/globals";
import { approvalStream } from "../approval-stream";
import { fakeClaudeInvocations, scriptFakeReply, scriptFakeStream } from "../fake-providers";
import { subagentStream } from "../subagent-stream";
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
const open = `${card}[data-status="pending"]`;
const queue = 'section[aria-label="Queue"]';
const resume = '[aria-label="Queue waiting"]';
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

async function selectAgent(name: string) {
  await $(sidebar).$(`button*=${name}`).click();
  await expect($(`${agentView} h2`)).toHaveText(name);
}

async function send(view: string, text: string) {
  await $(`${view} ${messageBox}`).setValue(text);
  await browser.keys("Enter");
  await expect($(`${view} ${messageBox}`)).toHaveValue("");
}

async function turnEnded(view: string, wait = 20000) {
  await expect($(`${view} ${messageBox}`)).toHaveAttribute("placeholder", "Message", { wait });
}

async function figureCount() {
  const figures = await $$(`${agentView} header [data-figure]`);
  return figures.length;
}

function invocations() {
  return readFileSync(fakeClaudeInvocations, "utf8").split("\n").filter(Boolean).length;
}

async function scrollTo(view: string, end: boolean) {
  await browser.execute(
    (selector: string, toEnd: boolean) => {
      const scroller = document.querySelector(`${selector} .overflow-y-auto`);
      if (scroller) scroller.scrollTop = toEnd ? scroller.scrollHeight : 0;
    },
    view,
    end,
  );
}

describe(`theme ${theme}`, () => {
  before(() => {
    scriptFakeStream(
      2,
      approvalStream([
        { tool: "Bash", input: { command: "bun run test", description: "Run the tests" } },
        { tool: "WebFetch", input: { url: "https://example.com/changelog" } },
      ]),
    );
    scriptFakeStream(3, subagentStream(45));
    scriptFakeStream(
      5,
      approvalStream([
        { tool: "Bash", input: { command: "bun run lint", description: "Check the code style" } },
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

  it("creates four shikigami", async () => {
    await createAgent("Tsubame", "Ai");
    await createAgent("Hotaru", "Kincha");
    await createAgent("Sabi", "Matcha");
    await createAgent("Fuji", "Fuji");
  });

  it("shows a chat with steps", async () => {
    await selectAgent("Tsubame");
    await send(agentView, "List the files in your folder");
    await turnEnded(agentView);
    const toggle = $(`${agentView} article:nth-of-type(1)`).$("button=2 steps");
    await toggle.waitForExist();
    await toggle.click();
    await scrollTo(agentView, true);
    await shot("chat-steps");
  });

  it("shows approval cards, open and answered", async () => {
    await send(agentView, "Please run the tests and read the changelog");
    const cards = $$(`${agentView} ${card}`);
    await expect(cards).toBeElementsArrayOfSize(2, { wait: 20000 });
    await scrollTo(agentView, true);
    await shot("chat-approval");
    await cards[1]?.$("button=Allow once").click();
    await expect(cards[1]).toHaveText(expect.stringContaining("Allowed"));
    await scrollTo(agentView, true);
    await shot("chat-approval-answered");
    await cards[0]?.$("button=Deny").click();
    await expect(cards[0]).toHaveText(expect.stringContaining("Denied"));
    await turnEnded(agentView);
  });

  it("shows paper figures out beside the avatar", async () => {
    await selectAgent("Hotaru");
    await send(agentView, "run subagents");
    await browser.waitUntil(async () => (await figureCount()) === 2, { timeout: 20000 });
    await browser.pause(800);
    await scrollTo(agentView, false);
    await shot("subagents");
  });

  it("shows the sidebar with every row state", async () => {
    await selectAgent("Sabi");
    await send(agentView, "NOSANDBOX please");
    await expect($(`${sidebar} [aria-label="Needs attention"]`)).toBeExisting({ wait: 30000 });
    await turnEnded(agentView);
    await selectAgent("Tsubame");
    await send(agentView, "Please run the linter");
    await expect($(`${agentView} ${open}`)).toBeDisplayed({ wait: 20000 });
    await selectAgent("Fuji");
    await expect($(`${sidebar} [aria-label="Waiting for you"]`)).toBeExisting();
    await expect($(`${sidebar} [data-sidebar-state="working"]`)).toBeExisting();
    await shot("sidebar");
    await selectAgent("Tsubame");
    await $(`${agentView} ${open}`).$("button=Allow once").click();
    await turnEnded(agentView);
    await selectAgent("Hotaru");
    await turnEnded(agentView, 60000);
  });

  it("shows a group chat with a hand-off and a mention", async () => {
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
    scriptFakeReply(invocations() + 1, "On it.\n@Hotaru check the README");
    await send(groupView, "Please check the README");
    await expect($$(`${groupView} article`)).toBeElementsArrayOfSize(3, { wait: 30000 });
    await turnEnded(groupView);
    await send(groupView, "@Hotaru thanks, what did you find?");
    await expect($$(`${groupView} article`)).toBeElementsArrayOfSize(4, { wait: 30000 });
    await turnEnded(groupView);
    await scrollTo(groupView, true);
    await shot("group");
    await scrollTo(groupView, false);
    await shot("group-top");
  });

  it("shows the queue and the resume bar", async () => {
    await selectAgent("Fuji");
    await send(agentView, "SIGNIN please");
    await expect($('button[aria-label="Stop"]')).toBeDisplayed();
    await send(agentView, "Run it again when you can");
    await expect($(queue)).toHaveText(expect.stringContaining("Run it again when you can"), {
      wait: 15000,
    });
    await shot("queue");
    await expect($(resume)).toHaveText(expect.stringContaining("1 queued message is waiting."), {
      wait: 30000,
    });
    await shot("resume");
  });

  it("shows the settings and the routines", async () => {
    await selectAgent("Tsubame");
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
