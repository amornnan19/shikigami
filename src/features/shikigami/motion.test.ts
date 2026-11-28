import { describe, expect, it } from "vitest";
import { transformOf } from "./figure-motion";
import { parseDuration } from "./motion";

describe("parseDuration", () => {
  it("reads milliseconds", () => {
    expect(parseDuration("4800ms")).toBe(4800);
  });

  it("reads seconds, the way a minified stylesheet writes 4800ms", () => {
    expect(parseDuration("4.8s")).toBe(4800);
    expect(parseDuration(" 0.2s ")).toBe(200);
  });

  it("is zero for a missing token", () => {
    expect(parseDuration("")).toBe(0);
  });
});

describe("transformOf", () => {
  it("rotates and scales around the part's pivot", () => {
    expect(transformOf("head", { r: 7 })).toBe(
      "translate(0px,0px) translate(24px,21px) rotate(7deg) scale(1,1) translate(-24px,-21px)",
    );
  });

  it("keeps a scale of zero instead of treating it as missing", () => {
    expect(transformOf("all", { sx: 0, ty: 1 })).toContain("scale(0,1)");
  });
});
