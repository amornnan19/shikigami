# Plan: issue #104, verify M3 end to end

## Goal

Prove every acceptance check of `docs/specs/routines.md` against current `main`, record the evidence
in `docs/verification/m3.md`, update the spec to what shipped, and close M3.

## Decisions

- Evidence file `docs/verification/m3.md`, same shape as m1/m2/m4: one row per spec check (1-11),
  proof (e2e spec and test, Rust test, or manual run), result, screenshot name; a "Manual run"
  section.
- Update the spec to what shipped (behaviour only): DST gap runs at the transition, a repeated hour
  once; time zone changes recompute next runs; a clock moved back never repeats a time; a refused
  due run is recorded as skipped ("Shikigami was closing"); history shows active runs plus the last
  20; the skip reason "the Mac was asleep" for times missed while the app was open; editing a queued
  routine message keeps its marker. Mark `Status: shipped (M3)`.
- Gaps: any check without automated proof that fakes can cover gets an e2e test (check 8, a routine
  run that needs approval, must be automated with the fake CLI and a short approval timeout if it is
  not yet).
- Manual run (approved by the user): in the real app with the user's real data folder (do NOT set
  `SHIKIGAMI_DATA_DIR`; you may set `SHIKIGAMI_WORKSPACES_DIR` to a new temp folder), create exactly
  one agent "M3 check" (Claude subscription, `claude-haiku-5-5`) and one routine "Hello check"
  (Every day at the next minute + 2, task "Reply with the word pong."). Check: Run now runs it with
  the "Routine: Hello check" marker; the scheduled time runs it once on its own; the history shows
  both. At most 3 real turns. Screenshots. Record the agents list before and after (read-only) and
  confirm only the test agent came and went. Delete the agent through the app at the end, quit, stop
  processes by PID, remove only your own temp workspace folder.

## Done

`bun run check`; `bun run e2e` 3/3; `docs/verification/m3.md` has a row for every check; the spec is
updated; the manual run recorded.
