# Plan: issue #114, one motion language and the app icon

## Goal

Bring the approved motion (the Motion tab of `docs/design/washi-direction.html`, v5) into the app:
the hitogata avatar moves with the shikigami's state, working marks show what it is doing, UI
transitions share one set of motion tokens, Reduce motion removes it all; and ship an original app
icon in the same language.

## Decisions

### State model (UI, derived from data the UI already has)

`figureState(agent, turn, steps, approvals)` in `src/features/shikigami/state.ts` (pure, tested):
- `waiting`: a pending approval card in that chat (or the agent's needs-you state);
- `tool`: the running turn has an open step (not a subagent step... subagent steps count as tool);
- `writing`: the running turn is streaming reply text and no step is open;
- `thinking`: a turn is running with no open step and no streamed text yet;
- `done` / `failed`: the turn just ended completed / failed; plays once, only when that chat is on
  screen (decided in the artifact), otherwise the sidebar row shows the state;
- `idle` otherwise.

### Figure and marks

- The hitogata avatar (`AgentAvatar` / `Hitogata`) becomes the articulated figure from the Motion
  tab: head, left arm, right arm and body as overlapping parts in the same fill, pivots at neck and
  shoulders, poses and loops per state exactly as in the artifact (copy keyframes, durations and
  easings from its markup and the motion tokens). State changes ease from the current pose.
- Where it animates (decided in the artifact): sidebar rows (32 px), the chat header (28 px), group
  author rows; the 1:1 author row avatar stays still (the header is the one watched).
- Working marks from the artifact: three ink drops beside the name (thinking), a brush tip trailing
  streaming text (writing), the enso ring around the avatar (tool), the sidebar ripple (exists);
  the vermilion seal pulse only for waiting.
- Motion tokens (`--m-dur-*`, `--m-ease-*`) are the only durations and easings used; dialogs open
  and close, cards appear, queue items enter and leave with them.
- Reduce motion (`prefers-reduced-motion` and the existing e2e switch): no animation anywhere; each
  state shows its still pose and still mark (as the artifact's Reduce motion preview).
- Performance: CSS/SVG/Web Animations only, transform and opacity only, no layout thrash; at most
  one running animation per avatar.

### App icon

- An original icon in the washi and ink language: the vermilion seal with the cut-out hitogata on a
  warm paper tile, following macOS icon shape and margins. Source SVG at
  `src-tauri/icons/source/icon.svg`.
- Generate every size with `rsvg-convert` into an `.iconset`, then `iconutil -c icns`; also the
  PNG sizes Tauri's bundle config lists (`src-tauri/tauri.conf.json` `bundle.icon`). A small
  script `scripts/make-icons.sh` does it and is rerunnable. Replace the placeholder icons.

## Tests

- Vitest: `figureState` for each state and transition; the done/failed only-on-screen rule.
- E2E (fake CLI scripted to think, stream, open a step, ask approval, finish, fail): screenshots of
  each state in both themes, a `data-figure-state` attribute asserted per state, and the Reduce
  motion config showing still poses (no running animations: `document.getAnimations().length === 0`).
- The icon: `iconutil` exit 0; the built app bundle (`tauri build --debug --no-bundle` is not
  enough; run `bun run app:build` only if it finishes under 15 minutes, else check
  `src-tauri/icons/icon.icns` with `sips -g pixelWidth`) and a PNG preview of the icon at 512 and
  32 px.

## Done

`bun run check`; `bun run e2e` 3/3; contrast script; the icon files; screenshots; a short screen
recording (ffmpeg, 10 s) of the figure cycling through states for the user to approve the motion.
