import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { $, browser, expect } from "@wdio/globals";

const theme = process.env.SHIKIGAMI_E2E_THEME === "dark" ? "dark" : "light";
const artifacts = join(import.meta.dirname, "..", "artifacts");
const frames = join(artifacts, `opening-frames-${theme}`);
const lastMs = 2490;
const beats: [string, number][] = [
  ["1-paper", 400],
  ["2-brush", 1000],
  ["3-hitogata", 1500],
  ["4-seal", 2000],
  ["5-lift", 2300],
];

async function seek(ms: number) {
  await browser.execute((at) => {
    for (const animation of document.getAnimations()) {
      const target = (animation.effect as KeyframeEffect | null)?.target;
      if (target instanceof Element && target.closest("[data-opening]")) {
        animation.pause();
        animation.currentTime = at;
      }
    }
  }, ms);
  await browser.pause(60);
}

describe(`opening stills ${theme}`, () => {
  it("saves a still of each of the five beats", async () => {
    await expect($('[data-opening="holding"]')).toExist({ wait: 10000 });
    for (const [name, at] of beats) {
      await seek(at);
      await browser.saveScreenshot(join(artifacts, `opening-${theme}-${name}.png`));
    }
  });

  it("records the opening as a video from its frames", async () => {
    rmSync(frames, { recursive: true, force: true });
    mkdirSync(frames, { recursive: true });
    const count = 75;
    for (let index = 0; index < count; index++) {
      await seek(Math.min(lastMs, Math.round((index * 2500) / (count - 1))));
      await browser.saveScreenshot(join(frames, `frame-${String(index).padStart(3, "0")}.png`));
    }
    const file = theme === "light" ? "opening.mp4" : "opening-dark.mp4";
    const result = spawnSync(
      "ffmpeg",
      [
        "-y",
        "-loglevel",
        "error",
        "-framerate",
        "30",
        "-i",
        join(frames, "frame-%03d.png"),
        "-vf",
        "scale=trunc(iw/2)*2:trunc(ih/2)*2",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        join(artifacts, file),
      ],
      { encoding: "utf8" },
    );
    rmSync(frames, { recursive: true, force: true });
    expect(result.status).toBe(0);
  });
});
