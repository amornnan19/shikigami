import { readFileSync } from "node:fs";
import { join } from "node:path";

type Rgb = [number, number, number];
type Lab = [number, number, number];

const css = readFileSync(join(import.meta.dirname, "..", "src", "index.css"), "utf8");
const lightBlock = css.slice(
  css.indexOf(":root {"),
  css.indexOf("@media (prefers-color-scheme: dark) {"),
);
const darkStart = css.indexOf("@media (prefers-color-scheme: dark) {");
const darkBlock = css.slice(
  darkStart,
  css.indexOf("}", css.indexOf("color-scheme: dark;", darkStart)),
);

function tokens(block: string): Record<string, Rgb> {
  const found: Record<string, Rgb> = {};
  for (const match of block.matchAll(/--([a-z-]+):\s*#([0-9a-f]{6});/gi)) {
    const hex = match[2] ?? "";
    found[match[1] ?? ""] = [0, 2, 4].map(
      (at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255,
    ) as Rgb;
  }
  return found;
}

const linear = (value: number) =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
const gamma = (value: number) =>
  value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;

function toLab([r, g, b]: Rgb): Lab {
  const [lr, lg, lb] = [linear(r), linear(g), linear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromLab([lightness, a, b]: Lab): Rgb {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb: Rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return rgb.map((value) => Math.min(1, Math.max(0, gamma(value)))) as Rgb;
}

function mix(first: Rgb, firstPercent: number, second: Rgb): Rgb {
  const a = toLab(first);
  const b = toLab(second);
  const weight = firstPercent / 100;
  return fromLab(a.map((value, at) => value * weight + (b[at] ?? 0) * (1 - weight)) as Lab);
}

function over(color: Rgb, percent: number, surface: Rgb): Rgb {
  return mix(color, percent, surface);
}

function luminance([r, g, b]: Rgb) {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function ratio(first: Rgb, second: Rgb) {
  const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return ((high ?? 0) + 0.05) / ((low ?? 0) + 0.05);
}

const SEAL_TEXT_INK = { light: 30, dark: 20 };
const MUTED_SIDE_INK = 15;
const FIELD_EDGE_INK = 40;
const WASH_INK = 6;
const BUTTON_HOVER = 90;

function report(theme: "light" | "dark") {
  const t = tokens(theme === "light" ? lightBlock : darkBlock);
  const base = tokens(lightBlock);
  const get = (name: string) => t[name] ?? base[name] ?? [0, 0, 0];
  const [paper, raised, sunk, ink, muted, shu, warn, ok] = [
    "paper",
    "paper-raised",
    "paper-sunk",
    "ink",
    "ink-muted",
    "shu",
    "warn",
    "ok",
  ].map(get) as Rgb[];
  const hoverOf = (surface: Rgb) => over(ink as Rgb, 5, surface);
  const sealText = mix(ink as Rgb, SEAL_TEXT_INK[theme], shu as Rgb);
  const mutedSide = mix(ink as Rgb, MUTED_SIDE_INK, muted as Rgb);
  const rows: [string, Rgb, Rgb, number][] = [];
  const surfaces: [string, Rgb][] = [
    ["sunk", sunk as Rgb],
    ["sunk, hovered", hoverOf(sunk as Rgb)],
    ["raised (selected row)", raised as Rgb],
    ["paper", paper as Rgb],
  ];
  for (const [name, surface] of surfaces) {
    rows.push([`ink on ${name}`, ink as Rgb, surface, 4.5]);
    rows.push([`muted ink on ${name}`, muted as Rgb, surface, 4.5]);
    rows.push([`sidebar muted ink on ${name}`, mutedSide, surface, 4.5]);
    const tint = over(shu as Rgb, 10, surface);
    rows.push([`needs-you label (seal text) on its tint over ${name}`, sealText, tint, 4.5]);
    rows.push([`raw seal on its tint over ${name} (not used for text)`, shu as Rgb, tint, 4.5]);
    rows.push([`seal dot on its tint over ${name}`, shu as Rgb, tint, 3]);
    rows.push([`warning dot on ${name}`, warn as Rgb, surface, 3]);
    rows.push([`ripple (muted ink) on ${name}`, muted as Rgb, surface, 3]);
    rows.push([`success mark on ${name}`, ok as Rgb, surface, 3]);
  }
  return { rows, sealText, mutedSide };
}

function forms(theme: "light" | "dark") {
  const t = tokens(theme === "light" ? lightBlock : darkBlock);
  const base = tokens(lightBlock);
  const get = (name: string) => (t[name] ?? base[name] ?? [0, 0, 0]) as Rgb;
  const [paper, raised, ink, muted, line, warn, ok, danger, onShu] = [
    "paper",
    "paper-raised",
    "ink",
    "ink-muted",
    "line",
    "warn",
    "ok",
    "danger",
    "on-shu",
  ].map(get) as Rgb[];
  const fieldEdge = mix(ink as Rgb, FIELD_EDGE_INK, line as Rgb);
  const wash = mix(ink as Rgb, WASH_INK, raised as Rgb);
  const bannerOverPaper = over(warn as Rgb, 10, paper as Rgb);
  const noticeOverRaised = over(warn as Rgb, 10, raised as Rgb);
  const rows: [string, Rgb, Rgb, number][] = [
    ["field edge on raised (input, select, textarea, day toggle)", fieldEdge, raised as Rgb, 3],
    ["focus ring (ink) on raised", ink as Rgb, raised as Rgb, 3],
    ["placeholder (muted ink) on raised", muted as Rgb, raised as Rgb, 4.5],
    ["ink on wash (routine row, highlighted option, code)", ink as Rgb, wash, 4.5],
    ["muted ink on wash (routine row detail)", muted as Rgb, wash, 4.5],
    ["error text (danger) on raised", danger as Rgb, raised as Rgb, 4.5],
    ["error text (danger) on paper", danger as Rgb, paper as Rgb, 4.5],
    ["error text (danger) on warning banner (10% over paper)", danger as Rgb, bannerOverPaper, 4.5],
    ["ink on warning banner (10% over paper)", ink as Rgb, bannerOverPaper, 4.5],
    ["ink on warning notice (10% over raised)", ink as Rgb, noticeOverRaised, 4.5],
    ["warning icon on warning banner (10% over paper)", warn as Rgb, bannerOverPaper, 3],
    ["warning icon on raised", warn as Rgb, raised as Rgb, 3],
    ["success icon on raised", ok as Rgb, raised as Rgb, 3],
    ["raised on ink (primary button, selected day)", raised as Rgb, ink as Rgb, 4.5],
    [
      "raised on ink at 90% over raised (primary button, hovered)",
      raised as Rgb,
      over(ink as Rgb, BUTTON_HOVER, raised as Rgb),
      4.5,
    ],
    ["on-seal on danger (destructive button)", onShu as Rgb, danger as Rgb, 4.5],
    [
      "on-seal on danger at 90% over raised (destructive button, hovered)",
      onShu as Rgb,
      over(danger as Rgb, BUTTON_HOVER, raised as Rgb),
      4.5,
    ],
  ];
  return { rows, fieldEdge };
}

const hex = ([r, g, b]: Rgb) =>
  `#${[r, g, b]
    .map((value) =>
      Math.round(value * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

let failed = false;
for (const theme of ["light", "dark"] as const) {
  const { rows, sealText, mutedSide } = report(theme);
  console.log(`\n### ${theme}: seal text ${hex(sealText)}, sidebar muted ${hex(mutedSide)}\n`);
  console.log("| Pair | Ratio | Needs | Result |");
  console.log("| --- | --- | --- | --- |");
  for (const [name, foreground, background, needs] of rows) {
    const value = ratio(foreground, background);
    const pass = value >= needs;
    const informational = name.includes("not used") || name.startsWith("muted ink on sunk");
    if (!pass && !informational) failed = true;
    console.log(
      `| ${name} | ${value.toFixed(2)} | ${needs.toFixed(1)} | ${pass ? "pass" : informational ? "fail (not used)" : "fail"} |`,
    );
  }
}
console.log("\n## Dialogs, forms and banners");
for (const theme of ["light", "dark"] as const) {
  const { rows, fieldEdge } = forms(theme);
  console.log(`\n### ${theme}: field edge ${hex(fieldEdge)}\n`);
  console.log("| Pair | Ratio | Needs | Result |");
  console.log("| --- | --- | --- | --- |");
  for (const [name, foreground, background, needs] of rows) {
    const value = ratio(foreground, background);
    const pass = value >= needs;
    if (!pass) failed = true;
    console.log(
      `| ${name} | ${value.toFixed(2)} | ${needs.toFixed(1)} | ${pass ? "pass" : "fail"} |`,
    );
  }
}
process.exit(failed ? 1 : 0);
