import { readFileSync } from "node:fs";
import { join } from "node:path";
import { $, browser, expect } from "@wdio/globals";

const artifacts = join(import.meta.dirname, "..", "artifacts");
const about = '[role="dialog"]:has(#about-description)';
const version = (
  JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "package.json"), "utf8")) as {
    version: string;
  }
).version;

describe("about", () => {
  it("opens from the About button with the version, licence and link", async () => {
    await $("button=About").click();
    await expect($(about)).toBeDisplayed();
    await expect($(`${about} h2`)).toHaveText("About Shikigami");
    await expect($(`${about} [data-testid="about-version"]`)).toHaveText(version);
    await expect($(about)).toHaveText(expect.stringContaining("PolyForm Noncommercial 1.0.0"));
    await expect($(about).$("button=View on GitHub")).toBeDisplayed();
    await browser.saveScreenshot(join(artifacts, "about.png"));
  });

  it("shows the third-party notices on request", async () => {
    await expect($('section[aria-label="Third-party notices"]')).not.toExist();
    await $(about).$("button=Third-party notices").click();
    const notices = $('section[aria-label="Third-party notices"]');
    await expect(notices).toHaveText(expect.stringContaining("## Rust crates"));
    await expect(notices).toHaveText(expect.stringContaining("## Fonts"));
    await browser.saveScreenshot(join(artifacts, "about-notices.png"));
  });

  it("closes with Escape and opens again with the notices folded", async () => {
    await browser.keys("Escape");
    await expect($(about)).not.toExist();
    await $("button=About").click();
    await expect($(about)).toBeDisplayed();
    await expect($('section[aria-label="Third-party notices"]')).not.toExist();
    await browser.keys("Escape");
    await expect($(about)).not.toExist();
  });

  it("opens from the app menu item", async () => {
    await browser.execute(() => {
      const internals = (
        window as unknown as {
          __TAURI_INTERNALS__: { invoke: (command: string) => Promise<unknown> };
        }
      ).__TAURI_INTERNALS__;
      return internals.invoke("e2e_choose_about_menu");
    });
    await expect($(about)).toBeDisplayed();
  });
});
