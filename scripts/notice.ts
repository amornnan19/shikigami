import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

type Entry = { name: string; version: string; license: string };
type Font = { name: string; copyright: string; source: string; license: string };

type NpmPackage = {
  name: string;
  version: string;
  license?: string | { type?: string };
  dependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
};

const root = path.resolve(import.meta.dirname, "..");
const TARGET = "aarch64-apple-darwin";
const ROOT_CRATE = "shikigami";
const COPYRIGHT_HOLDER = "Amornnan";
const FONT_PACKAGES: Record<string, Font> = {
  "@fontsource/ibm-plex-mono": {
    name: "IBM Plex Mono",
    copyright: "Copyright 2017 IBM Corp.",
    source: "https://github.com/IBM/plex",
    license: "OFL-1.1",
  },
  "@fontsource/shippori-mincho": {
    name: "Shippori Mincho",
    copyright: "Copyright 2021 The Shippori Mincho Project Authors",
    source: "https://github.com/fontdasu/ShipporiMincho",
    license: "OFL-1.1",
  },
  "@fontsource/zen-kaku-gothic-new": {
    name: "Zen Kaku Gothic New",
    copyright: "Copyright 2022 The Zen Project Authors",
    source: "https://github.com/googlefonts/zen-kakugothic",
    license: "OFL-1.1",
  },
};

function compare(a: Entry, b: Entry): number {
  if (a.name !== b.name) {
    return a.name < b.name ? -1 : 1;
  }
  if (a.version === b.version) {
    return 0;
  }
  return a.version < b.version ? -1 : 1;
}

function rustEntries(): Entry[] {
  const raw = execFileSync(
    "cargo",
    [
      "tree",
      "--manifest-path",
      path.join(root, "src-tauri", "Cargo.toml"),
      "--target",
      TARGET,
      "--edges",
      "normal",
      "--prefix",
      "none",
      "--format",
      "{p}|{l}",
      "--locked",
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  const seen = new Map<string, Entry>();
  const missing: string[] = [];
  for (const line of raw.split("\n")) {
    const match = /^(\S+) v(\S+)[^|]*\|(.*)$/.exec(line);
    if (!match || match[1] === ROOT_CRATE) {
      continue;
    }
    const [, name, version, license] = match;
    if (!license.trim()) {
      missing.push(`${name} ${version}`);
      continue;
    }
    seen.set(`${name} ${version}`, { name, version, license: license.trim() });
  }
  if (missing.length > 0) {
    throw new Error(`Rust crates without a license field: ${missing.join(", ")}`);
  }
  return [...seen.values()].sort(compare);
}

function readPackage(dir: string): NpmPackage | null {
  const file = path.join(dir, "package.json");
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as NpmPackage) : null;
}

function findPackageDir(name: string, from: string): string | null {
  let dir = from;
  for (;;) {
    const candidate = path.join(dir, "node_modules", name);
    if (readPackage(candidate)) {
      return candidate;
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      return null;
    }
    dir = parent;
  }
}

function npmEntries(): Entry[] {
  const manifest = readPackage(root) as NpmPackage;
  const seen = new Map<string, Entry>();
  const missing: string[] = [];
  const pending: { name: string; from: string; optional: boolean }[] = Object.keys(
    manifest.dependencies ?? {},
  ).map((name) => ({ name, from: root, optional: false }));
  while (pending.length > 0) {
    const { name, from, optional } = pending.pop() as (typeof pending)[number];
    const dir = findPackageDir(name, from);
    if (!dir) {
      if (!optional) {
        missing.push(`${name} (not installed, run bun install)`);
      }
      continue;
    }
    if (seen.has(dir)) {
      continue;
    }
    const pkg = readPackage(dir) as NpmPackage;
    const license = typeof pkg.license === "string" ? pkg.license : pkg.license?.type;
    if (!license) {
      missing.push(`${pkg.name} ${pkg.version}`);
    }
    seen.set(dir, { name: pkg.name, version: pkg.version, license: license ?? "" });
    for (const dep of Object.keys(pkg.dependencies ?? {})) {
      pending.push({ name: dep, from: dir, optional: false });
    }
    for (const dep of Object.keys(pkg.optionalDependencies ?? {})) {
      pending.push({ name: dep, from: dir, optional: true });
    }
  }
  if (missing.length > 0) {
    throw new Error(`npm packages without a license field: ${missing.join(", ")}`);
  }
  return [...seen.values()].sort(compare);
}

function fontEntries(npm: Entry[]): { fonts: { font: Font; version: string }[]; rest: Entry[] } {
  const fonts = Object.entries(FONT_PACKAGES).map(([pkg, font]) => {
    const entry = npm.find((candidate) => candidate.name === pkg);
    if (!entry) {
      throw new Error(`Font package ${pkg} is not a production dependency`);
    }
    if (entry.license !== font.license) {
      throw new Error(`Font package ${pkg} is ${entry.license}, expected ${font.license}`);
    }
    return { font, version: entry.version };
  });
  return { fonts, rest: npm.filter((entry) => !(entry.name in FONT_PACKAGES)) };
}

function list(entries: Entry[]): string {
  return entries.map((entry) => `- ${entry.name} ${entry.version}: ${entry.license}`).join("\n");
}

function main(): void {
  const rust = rustEntries();
  const { fonts, rest } = fontEntries(npmEntries());
  const text = [
    `Shikigami\nCopyright (c) 2026 ${COPYRIGHT_HOLDER}\n`,
    "Shikigami is licensed under the PolyForm Noncommercial License 1.0.0. See the LICENSE file.\n",
    "Shikigami includes the third-party software and fonts listed below. Each is used under its own",
    "license, shown as an SPDX expression. Regenerate this file with `bun run notice`.\n",
    `## Rust crates (${rust.length})\n`,
    list(rust),
    `\n## npm packages (${rest.length})\n`,
    list(rest),
    `\n## Fonts (${fonts.length})\n`,
    "Licensed under the SIL Open Font License 1.1 (OFL-1.1), https://openfontlicense.org.\n",
    fonts
      .map(
        ({ font, version }) =>
          `- ${font.name}, from @fontsource ${version}: ${font.copyright} (${font.source}): ${font.license}`,
      )
      .join("\n"),
    "",
  ].join("\n");
  writeFileSync(path.join(root, "NOTICE"), text);
  console.log(
    `NOTICE: ${rust.length} Rust crates, ${rest.length} npm packages, ${fonts.length} fonts`,
  );
}

main();
