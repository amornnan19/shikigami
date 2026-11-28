import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AGENT_COLORS, avatarClass, chipClass, swatchClass, tintClass } from "./colors";

const css = readFileSync(join(import.meta.dirname, "..", "..", "index.css"), "utf8");

describe("agent colours", () => {
  it("keeps the nine stored keys", () => {
    expect(AGENT_COLORS.map((entry) => entry.name)).toEqual([
      "slate",
      "red",
      "orange",
      "amber",
      "green",
      "teal",
      "blue",
      "violet",
      "pink",
    ]);
  });

  it("resolves every stored key to its own classes", () => {
    for (const entry of AGENT_COLORS) {
      expect(swatchClass(entry.name)).toBe(`bg-agent-${entry.name}`);
      expect(tintClass(entry.name)).toBe(`text-agent-${entry.name}`);
      expect(chipClass(entry.name)).toContain(`text-agent-${entry.name}-text`);
      expect(avatarClass(entry.name)).toContain(`text-agent-${entry.name}-text`);
    }
  });

  it("falls back to the first key for an unknown one", () => {
    const first = AGENT_COLORS[0].name;
    expect(swatchClass("chartreuse")).toBe(swatchClass(first));
    expect(tintClass("")).toBe(tintClass(first));
    expect(chipClass("chartreuse")).toBe(chipClass(first));
    expect(avatarClass("chartreuse")).toBe(avatarClass(first));
  });

  it("gives every key a colour in the stylesheet, its text colour and a theme entry", () => {
    for (const { name } of AGENT_COLORS) {
      expect(css).toContain(`--agent-${name}:`);
      expect(css).toContain(`--agent-${name}-text:`);
      expect(css).toContain(`--color-agent-${name}: var(--agent-${name});`);
      expect(css).toContain(`--color-agent-${name}-text: var(--agent-${name}-text);`);
    }
  });

  it("gives every label a different name", () => {
    const labels = AGENT_COLORS.map((entry) => entry.label);
    expect(new Set(labels).size).toBe(labels.length);
  });
});
