# Plan: issue #128 (part 2), the About screen

## Decisions

- An "About Shikigami" dialog in the washi design: the seal wordmark, version (from the app's
  package version via a Rust command `app_info` returning version and build target), the tagline
  "Coding shikigami on your Mac.", "Licensed under PolyForm Noncommercial 1.0.0", a "View on GitHub"
  link (opens the repo in the default browser through the existing opener plugin; the only network
  action and only on click), and "Third-party notices" which shows the NOTICE text (bundled as a
  resource or embedded at build time with `include_str!`) in a scrolling mono block.
- Entry points: the macOS app menu item "About Shikigami" (replace Tauri's default about item with
  ours) and a small "About" button at the bottom of the home and settings screens.
- Both themes; contrast script extended if new pairs appear.

## Done

`bun run check`; the relevant e2e configs plus a new `about.e2e.ts` (opens from the button, shows
the version and the notices; the menu item cannot be clicked from WebDriver, so its handler is
unit-tested or covered by an e2e command hook); screenshots in both themes.
