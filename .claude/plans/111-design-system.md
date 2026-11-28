# Plan: issue #111, set the washi and ink design direction and design system

## Goal

Turn the approved design artifact (v5, https://claude.ai/artifact/79f8W77ZKyC6TGzaCzKZ7u, source
committed as `docs/design/washi-direction.html`) into the app's design system: tokens, fonts and
dark mode, applied so every existing screen renders in the new palette in light and dark without
hard-coded colours. Screen-by-screen polish is #112/#113; motion is #114.

## Decisions

- Source of truth: the "Tokens for code" block (CSS custom properties and JSON) in
  `docs/design/washi-direction.html`. Copy token names and values exactly; do not invent values.
- `src/index.css`:
  - Replace the shadcn neutral `:root`/`.dark` variables with the washi tokens, and map shadcn's
    semantic variables onto them (`--background` = paper, `--card` = raised sheet, `--foreground` =
    ink, `--muted-foreground` = muted ink, `--border` = hairline, `--primary` = ink (buttons are
    ink, never vermilion), `--ring` = focus ring token, `--destructive` = danger, plus new
    `--accent-seal` (vermilion, used only for "needs you"), `--success`, `--warning`).
  - Expose type, spacing, radius, elevation and motion tokens in `@theme inline` so Tailwind
    classes use them (`font-heading`, `font-sans`, `font-mono`, `rounded-*`, `shadow-*`).
  - Paper grain on the window background as an inline SVG noise data URI at low opacity (as in the
    artifact); raised sheets stay flat.
- Dark mode follows the system: replace the `.dark` class variant with
  `@media (prefers-color-scheme: dark)` (keep the `dark:` variant working through it). No in-app
  toggle in this issue.
- Fonts, bundled, never from Google Fonts at runtime (network rule): add `@fontsource/shippori-mincho`,
  `@fontsource/zen-kaku-gothic-new`, `@fontsource/ibm-plex-mono` (exact pins; packages MIT, fonts
  OFL-1.1; record in `docs/decisions/0001-stack.md` and the NOTICE third-party list when it exists).
  Import only the weights the tokens use. Headings use Shippori Mincho, UI text Zen Kaku Gothic New,
  code IBM Plex Mono.
- Agent colours: the stored colour keys stay (no migration). Map each existing key in
  `src/features/agents/colors.ts` to the artifact's agent palette (ai, matcha, kincha, fuji, sabi,
  and the nearest washi tones for any extra keys), as CSS variables per key with light and dark
  values; `swatch`/`tint`/`chip` classes read those variables. Labels shown to the user become the
  washi names with the old hue in parentheses only if two keys would otherwise look alike — decide
  by contrast, list the mapping in the report.
- Sweep: every hard-coded Tailwind colour class (`bg-slate-*`, `text-red-*`, `amber-*`, …) and hex
  in `src/` is replaced by a token class. Status colours: success, warning, danger, seal.
- Contrast: every text/background pair in use meets WCAG AA in both themes; write the table into
  `docs/design/contrast.md` (pairs, ratio, pass).

## Tests

- `grep -rnE '(bg|text|border|ring|fill|stroke)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]' src` returns nothing; no hex colours in `src/` outside `index.css`.
- Vitest for the colour-key mapping (every stored key resolves; unknown key falls back).
- E2E: an e2e-only switch `SHIKIGAMI_E2E_THEME=dark|light` forcing the appearance (behind the `e2e`
  feature), and screenshots of the sidebar, a chat with steps and an approval card, group chat,
  settings and routines in light and dark.

## Done

`bun run check`; `bun run e2e` 3/3; the grep checks; the contrast table; a design review of the
light and dark screenshots against the artifact.
