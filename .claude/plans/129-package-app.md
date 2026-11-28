# Plan: issue #129, package and sign Shikigami.app

## Goal

A release build of Shikigami.app (and a .dmg) signed with the user's free Apple Development
identity, so it runs from Finder like any Mac app and the Keychain stops asking again after
rebuilds. Single user, this Mac only: no Developer ID, no notarisation.

## Decisions

- `scripts/build-app.sh`: finds the first valid "Apple Development:" identity with
  `security find-identity -v -p codesigning`, exports it as `APPLE_SIGNING_IDENTITY` (Tauri's
  documented variable) and runs `bun run app:build`. Fails with a clear message when none exists.
  The identity string is never written into the repository (it contains the account email); no
  `signingIdentity` in `tauri.conf.json`.
- `package.json` script `app:release` runs the script.
- Hardened runtime as Tauri sets it; add `src-tauri/Entitlements.plist` only if the signed app
  needs an entitlement to run (WebKit JIT, outgoing network for the CLI is a child process, not the
  app); justify each entitlement in the report.
- Verify the bundle: `codesign --verify --deep --strict --verbose=2` on the .app, `spctl -a -vv`
  result recorded (expected to be rejected for an Apple Development signature; that is fine for
  local use and is reported, not "fixed"), the icon in Finder and the Dock, the .dmg mounts and
  contains the app.
- Finder launch: open the built app with `open -a <path>` (no terminal environment reaches it),
  confirm it finds `claude` through its search path and shows "Ready" in Settings; run one real turn
  in the user's real data (approved: a temp agent "M5 check", Claude subscription,
  `claude-haiku-5-5`, "Reply with the word pong.", then delete the agent; set only
  `SHIKIGAMI_WORKSPACES_DIR` is not possible from Finder, so the agent's workspace goes to the
  default `~/Shikigami/agents/m5-check`; delete that folder through the app's delete with the
  folder option, or report it if it remains).
- Record the build size, the macOS version and the result in `docs/verification/m5-package.md`.

## Done

`codesign --verify` exit 0; the .dmg exists; screenshots of the Dock icon, Finder, Settings Ready,
and the pong turn; the agents list before and after unchanged except the test agent.
