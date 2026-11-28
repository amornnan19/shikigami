# M5 package and sign (issue #129)

- Date: 2026-11-29
- macOS: 27.2.1, Apple silicon (arm64)
- Claude Code CLI: 2.1.332
- Build: `bun run app:release` (`scripts/build-app.sh`): picks the first valid "Apple Development:"
  identity from `security find-identity -v -p codesigning` and passes it to `tauri build` as
  `APPLE_SIGNING_IDENTITY`. The identity is not stored in the repository.
- Size: `Shikigami.app` 19 MB on disk (18.90 MiB by Tauri), `Shikigami_0.13.0_aarch64.dmg` 6.4 MiB.

## Checks

| Check | Result |
| --- | --- |
| `codesign --verify --deep --strict --verbose=2 Shikigami.app` | exit 0, "valid on disk", "satisfies its Designated Requirement" |
| Hardened runtime | `flags=0x10000(runtime)`; no entitlements were needed to run |
| `spctl -a -vv Shikigami.app` | rejected, as expected for an Apple Development signature (no Developer ID, no notarisation); fine for this Mac |
| .dmg mounts | holds `Shikigami.app` and an `Applications` link |
| Opened with `open -a` (no terminal environment) | starts; Settings shows "Ready 2.1.332 (Claude Code)", so the CLI is found through the search path |
| Dock | the new icon shows |
| Real turn from the Finder-launched app | agent "M5 check", model `haiku`, Claude subscription, "Reply with the word pong." answered "pong" |
| Cleanup | agent deleted with the folder option; `~/Shikigami/agents` empty; agent list empty before and after |
