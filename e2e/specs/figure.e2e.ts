import { join } from "node:path";
import { $, $$, browser, expect } from "@wdio/globals";

const theme = process.env.SHIKIGAMI_E2E_THEME === "dark" ? "dark" : "light";
const artifacts = join(import.meta.dirname, "..", "artifacts");
const sidebar = 'aside[aria-label="Shikigami"]';
const agentView = 'section[aria-label="Shikigami"]';
const messageBox = 'textarea[aria-label="Message"]';
const headerFigure = `${agentView} header [data-figure-state]`;
const rowFigure = `${sidebar} section[aria-label="Shikigami list"] li [data-figure-state]`;
const card = 'section[aria-label="Approval request"]';
const settle = 900;

async function state(selector: string, name: string, wait = 20000) {
  await expect($(selector)).toHaveAttribute("data-figure-state", name, { wait });
}

async function shot(name: string) {
  await browser.pause(settle);
  await browser.saveScreenshot(join(artifacts, `figure-${theme}-${name}.png`));
}

async function running() {
  return browser.execute(() => document.getAnimations().length);
}

async function send(text: string) {
  await $(`${agentView} ${messageBox}`).setValue(text);
  await browser.keys("Enter");
  await expect($(`${agentView} ${messageBox}`)).toHaveValue("");
}

describe(`figure states ${theme}`, () => {
  it("rests in the idle pose with the paper moving slowly", async () => {
    await $("button=New shikigami").click();
    await $("#agent-name").setValue("Tsubame");
    await $('[role="radio"][aria-label="Ai"]').click();
    await $("button=Create").click();
    await expect($(`${agentView} h2`)).toHaveText("Tsubame");
    await state(headerFigure, "idle");
    await state(rowFigure, "idle");
    expect(await running()).toBeGreaterThan(0);
    await shot("idle");
  });

  it("thinks with ink drops beside the name", async () => {
    await send("Read the notes");
    await state(headerFigure, "thinking");
    await state(rowFigure, "thinking");
    await expect($(`${agentView} article [data-mark="drops"]`)).toBeDisplayed();
    await shot("thinking");
  });

  it("writes with a brush tip trailing the reply", async () => {
    await state(headerFigure, "writing");
    await expect($(`${agentView} article .brush-trail`)).toExist();
    await expect($(`${agentView} article [data-mark="drops"]`)).not.toExist();
    await shot("writing");
  });

  it("works inside an ink ring while a tool runs", async () => {
    await state(headerFigure, "tool");
    await state(rowFigure, "tool");
    await expect($(`${headerFigure} [data-mark="enso"]`)).toExist();
    await expect($(`${agentView} article .brush-trail`)).not.toExist();
    await shot("tool");
  });

  it("raises a hand while an approval waits and the seal pulses", async () => {
    await state(headerFigure, "waiting");
    await state(rowFigure, "waiting");
    await expect($(`${headerFigure} [data-mark="enso"]`)).not.toExist();
    await expect($(`${agentView} ${card} .seal-pulse`)).toBeDisplayed();
    await shot("waiting");
    await $(`${agentView} ${card}`).$("button=Allow once").click();
  });

  it("bows once when the turn completes, then rests", async () => {
    await state(headerFigure, "done");
    await shot("done");
    await state(headerFigure, "idle", 15000);
    await state(rowFigure, "idle");
  });

  it("crumples once when the turn fails, then rests", async () => {
    await send("Try again");
    await state(headerFigure, "thinking");
    await state(headerFigure, "failed");
    await shot("failed");
    await state(headerFigure, "idle", 15000);
  });

  it("keeps the avatar in a one to one transcript still", async () => {
    const article = `${agentView} article:nth-of-type(1)`;
    expect(await $$(`${article} [data-figure-state]`)).toHaveLength(0);
    await expect($(`${article} [data-figure-avatar]`)).toBeDisplayed();
  });
});
