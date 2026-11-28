import { readFileSync } from "node:fs";
import { join } from "node:path";
import { $, $$, browser, expect } from "@wdio/globals";
import { approvalStream } from "../approval-stream";
import { fakeClaudeApprovals, scriptFakeStream } from "../fake-providers";

const artifacts = join(import.meta.dirname, "..", "artifacts");
const sidebar = 'aside[aria-label="Shikigami"]';
const agentView = 'section[aria-label="Shikigami"]';
const settings = '[role="dialog"]:has(#agent-settings-description)';
const editor = '[role="dialog"]:has(#routine-editor-description)';
const card = 'section[aria-label="Approval request"]';
const marker = '[data-part="routine-marker"]';
const waiting = '[aria-label="Waiting for you"]';
const slow = 25000;

function decisions(): { behavior: string; message?: string }[] {
  return readFileSync(fakeClaudeApprovals, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

describe("routine run that needs approval", () => {
  before(async () => {
    scriptFakeStream(
      1,
      approvalStream([
        { tool: "Bash", input: { command: "ls -la", description: "List the files in the folder" } },
      ]),
    );
    await $("button=New shikigami").click();
    await $("#agent-name").setValue("Watcher");
    await $("button=Create").click();
    await expect($(`${agentView} h2`)).toHaveText("Watcher");
    await $('button[aria-label="Shikigami settings"]').click();
    await browser.execute(() => {
      document
        .querySelector('[role="dialog"] section[aria-label="Routines"]')
        ?.scrollIntoView({ block: "start" });
    });
    await $("button=New routine").click();
    await $("#routine-name").setValue("Tidy up");
    await $("#routine-task").setValue("List the files");
    await $("button=Save routine").click();
    await expect($(editor)).not.toExist();
  });

  it("shows a card in the agent's chat and marks the agent as needing the user", async () => {
    await $(`${settings} li[data-routine="Tidy up"]`).$("button=Run now").click();
    await browser.keys("Escape");
    await expect($(settings)).not.toExist();
    const open = $(`${agentView} article ${card}`);
    await expect(open).toBeDisplayed({ wait: slow });
    await expect($(`${agentView} article ${marker}`)).toHaveText("Routine: Tidy up");
    await expect(open).toHaveText(expect.stringContaining("ls -la"));
    await expect($(`${sidebar} ${waiting}`)).toBeExisting();
    await expect($(`${sidebar} li:nth-child(1)`)).toHaveText(expect.stringContaining("Needs you"));
    await browser.saveScreenshot(join(artifacts, "routine-approval-card.png"));
  });

  it("denies the card when nobody answers and says it timed out", async () => {
    const open = $(`${agentView} article ${card}`);
    await expect(open).toHaveText(expect.stringContaining("Timed out"), { wait: 30000 });
    await expect(open.$("button=Allow once")).not.toExist();
    await expect($(`${sidebar} ${waiting}`)).not.toExist({ wait: slow });
    const [answer] = decisions();
    expect(answer?.behavior).toBe("deny");
    expect(answer?.message).toBe("No answer within 10 minutes, so this request was denied.");
    await expect($$(`${agentView} article ${marker}`)).toBeElementsArrayOfSize(1);
    await browser.saveScreenshot(join(artifacts, "routine-approval-timed-out.png"));
  });
});
