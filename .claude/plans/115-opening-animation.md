# Plan: issues #115 (opening animation) and #135 (reliable figure e2e)

## Goal

Build the approved opening animation (design artifact v7, source now committed as
`docs/design/washi-direction.html`: Motion tab, "Opening animation") into the app, and make the
figure state e2e reliable.

## Decisions (#115)

- Copy the beats, timings, easings and SVG from the artifact's Opening section; do not reinvent.
  Add `--m-dur-open` and `--m-dur-open-reduce` to `src/index.css` from its token block.
- `src/features/opening/Opening.tsx`: a full-window overlay mounted above the app on a cold launch
  only (once per process; not on window focus or a webview reload in dev). It plays the five beats
  over the app, which renders underneath and loads normally.
- Ready signal: the app is ready when the first agents/groups queries have resolved (or errored).
  If not ready at the end of beat 4 (2.1 s), the sheet holds on the stamped wordmark until ready,
  then lifts (beat 5, 400 ms from ready). Never blocks longer than ready + 400 ms.
- Skip: a click anywhere or any key finishes it at once (the sheet lifts in `--m-dur-stroke` with
  `--m-ease-lift`), also during the hold; the overlay never takes keyboard focus away from the app
  afterwards.
- Setting "Play the opening animation" (default on) stored in the existing settings table
  (`ui.opening` key) through Rust commands; shown on the home screen near the About button as a
  small toggle. Off: no overlay at all.
- Reduce motion: a `--m-dur-open-reduce` fade of the static wordmark only.
- Performance: transform/opacity only, one timeline (Web Animations), no layout work during it.
- e2e builds: an `e2e` switch `SHIKIGAMI_E2E_OPENING=1` enables it (off by default in e2e so other
  specs are unaffected); `SHIKIGAMI_E2E_OPENING_HOLD_MS` delays the ready signal to test the hold.

## Decisions (#135)

- `e2e/specs/figure.e2e.ts`: replace fixed delays with waits on `data-figure-state` and on
  `document.getAnimations()` reaching a running state for the asserted element; same for the seal
  pulse. Prove with 10 consecutive runs of both figure configs.

## Tests

- Vitest: the ready/hold/skip state machine (pure).
- E2E (`wdio.opening.conf.ts`): plays and ends with the app usable; skip by click and by key; the
  hold (delayed ready) keeps the wordmark until ready; the setting off shows no overlay after a
  relaunch; Reduce motion shows only the fade. Stills of the five beats in light and dark, and a
  recording `e2e/artifacts/opening.mp4` (ffmpeg from frames) for the user.

## Done

`bun run check`; full e2e 3/3; figure configs 10/10; `bun scripts/contrast.ts`; the recording.
