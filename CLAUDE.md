# Shikigami

A macOS app that runs coding agents on this computer. Each agent works in its own folder, under a
sandbox, and can run on a schedule or hand work to another agent. Everything stays on this Mac.

The repository is public on GitHub (`amornnan19/shikigami`). Anything committed is public.

## Clean-room rule

Shikigami is written from scratch. It is inspired by OpenBot, whose source is kept outside this
repository at `../openbot-reference` for reference only. OpenBot is licensed PolyForm Noncommercial;
none of it may enter this repository.

- **Spec side** may study OpenBot (use the app, read its docs and source) and writes behaviour specs
  in `docs/specs/` with the `spec` skill. A spec says what the user sees and can do, never how
  OpenBot does it.
- **Code side** builds only from the specs and the GitHub issues. It does not open
  `../openbot-reference`, and copies nothing from it: no code, file or identifier names, styles,
  interface text, prompts, icons, assets or schema.
- How a feature is built is our own design, decided with the user.
- Third-party libraries are used under their own licenses. Check a new dependency's license before
  adding it.

## Stack

- Desktop shell: Tauri 2. Backend in Rust (`src-tauri/`): agent CLI processes, sandbox, scheduling,
  database.
- UI: React with TypeScript (`src/`), built with Vite. Package manager: Bun.
- Storage: SQLite on this Mac. The user's database is the source of truth.
- Claude only: agents run on the Claude Code CLI.
- macOS only. No cloud services of our own.

Libraries and tools (reasons in `docs/decisions/0001-stack.md`):

- UI: shadcn/ui on Radix, Tailwind CSS, TanStack Query for data from Rust, Zustand for screen state.
- Rust: Tokio (async and child processes), rusqlite with refinery migrations, serde.
- Lint and format: Biome (TypeScript), rustfmt and clippy (Rust).
- Tests: Vitest (UI), `cargo test` (Rust), WebdriverIO with the Tauri embedded provider for end to
  end on macOS (test builds only).
- Business rules and the sandbox live in Rust. The UI never runs SQL or spawns processes.
- Check a dependency's license before adding it. Permissive licenses (MIT, Apache-2.0, BSD, ISC)
  are fine. `deny.toml` is the enforced list (`cargo deny check`, run in CI). MPL-2.0 is allowed
  only for named transitive crates that come with Tauri and are used unmodified; a direct
  dependency stays permissive. `bun audit --production` must pass; development tools only warn.

## Database

Migrations run as one grouped refinery run with `PRAGMA foreign_keys = OFF`. `Database::open` turns
foreign keys on only after the run and a clean `PRAGMA foreign_key_check`. SQLite ignores
`foreign_keys` inside a transaction, so a table rebuild with foreign keys on would cascade-delete
every child row. Never edit a migration that has been merged; add a new one.

A scheduled routine time is consumed only together with its run record: code that advances
`next_run_at` or sets `done` must leave a `routine_runs` row (run, skipped or missed) on every path.
Anything that recomputes `next_run_at` from `now` must not move it to or before a time that already ran.

A workspace folder belongs to exactly one agent row. Code that creates, recreates, moves or trashes a
workspace folder must check that no other agent row records that path.

## Running agent CLIs

A CLI that Shikigami starts gets an explicit PATH built from the provider search list; a
Finder-launched app only has /usr/bin:/bin:/usr/sbin:/sbin, and npm-installed CLIs need node on
PATH. Start each CLI in its own process group and kill the group on timeout or stop. Bound how much
output is read. Start each agent CLI isolated from the user's own configuration of that CLI: no
user-level settings, hooks, plugins, output styles or MCP servers. For Claude Code:
`--setting-sources "" --strict-mcp-config --permission-mode manual --permission-prompts none`.
Every agent CLI loads no setting sources; Shikigami passes the folder's CLAUDE.md text itself.
Claude Code's sandbox covers shell commands only, and its read-only commands run without a prompt on
any path. Every turn's `--settings` keeps outside reads blocked
(`permissions.blockReadsOutsideWorkingDirectories`), and failure detection matches text the real CLI
prints, captured by a probe.
A turn that fails before spawn for a reason that belongs to the agent (sign-in, missing CLI) starts no
other queued work addressed to that agent; only a chat-level failure (a missing folder) lets the
agent's other chats proceed.
Keep the CLI's own sign-in working.
Build an agent CLI's environment from an allowlist (HOME, USER, LOGNAME, SHELL, TMPDIR, LANG, LC_*,
TERM, PATH); never pass the app's whole environment.
Anything that starts a turn or spawns a provider process must refuse while the app is shutting down
(`TurnRegistry` closing); `kill_all` runs on the main thread while runner tasks keep running.
Anything that can reach the permission prompt host must be a request the spec says to ask about. Refused
actions (writes outside the folder, protected-path and settings-file writes) are refused in the turn
settings themselves, never left to the user's answer.

## Provider sign-in

Shikigami wraps each provider's official CLI; it never offers its own sign-in to a provider.

- Run the provider's CLI exactly as published. Never modify it, and never remove or disable any of
  its sign-in methods.
- Sign-in to a Claude account always completes through Anthropic's own flow (for example the user
  running `claude auth login`). Shikigami never reads, copies, stores or forwards Claude.ai OAuth
  credentials or session tokens, including when it gives agents their own config directory.
- Each user authenticates with their own subscription or their own API key, billed to them.
  Shikigami never pays for, resells or pools usage.
- Subscription limits assume ordinary individual use. Heavy unattended automation (routines,
  agents messaging each other) should offer and prefer the user's API key.
- Policy source: https://code.claude.com/docs/en/legal-and-compliance (re-check before a release).

## Secrets

Secrets live only in the macOS Keychain. Decrypt a secret only when it is about to be used (a turn),
never on a status or list path. A failed read must never block turning the feature off or removing
it. The value never reaches the UI, logs, errors, the database or Debug output. Redact a secret passed
to a child from every text that reaches the database or an event: step input and output, reply
text, notices and errors.
Exception: in API-key mode the key is handed to Claude Code through `apiKeyHelper` in the turn's
`--settings`, never through the CLI's environment. The helper prints a 0600 key file in
`<data>/tmp` (excluded from backups) and deletes it as it prints, so the key is on disk only from
just before the spawn until the CLI's first read; the CLI is given a very large
`CLAUDE_CODE_API_KEY_HELPER_TTL_MS` so it does not reread it, and a rejected sign-in
(`system/api_retry` with 401/403) ends the turn as a sign-in failure. Files left by a crash are
swept at startup.

## Planning

- Milestones live on GitHub (M0 Foundation ... M9). MVP is M0-M5.
- Work is tracked as GitHub issues in a milestone. Use the `issue` skill to break a milestone down.
- One issue per branch: `<issue-number>-<short-slug>`, from `main`.
- Plan an issue with `plan-issue`, review it with `review-branch`, land it with `ship-issue`.

## Skills

A task that repeats and must be done the same way every time becomes a project skill in
`.claude/skills/<name>/SKILL.md`. When a procedure comes up a second time, write or update its skill
instead of repeating it from memory, and add it to this table. Use the skill whenever its task comes
up.

| Skill | Use it to |
| --- | --- |
| `spec` | write a behaviour spec in `docs/specs/` |
| `issue` | break a milestone or spec into GitHub issues |
| `plan-issue` | write an issue's plan in `.claude/plans/` and hand it to the implementer |
| `review-branch` | have a pushed branch reviewed from git objects |
| `check-app` | run the real app with temp data, screenshot it, stop it by PID |
| `ship-issue` | verify, commit, push, open and merge the pull request |

## Safety defaults (product rules)

These come from the specs and hold for every feature:

- A new agent writes and reads only inside its workspace, cannot read secrets, and asks before
  risky actions.
- No answer to an approval means deny. A broken setting means the strictest mode.
- Work that one agent or a routine causes another agent to do runs at the lower of the two access
  levels.
- Nothing connects to the network except agent providers and the sites agents use.

## Git

- Conventional Commits: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`, `perf:`, `style:`.
  Lower case after the colon, imperative, no trailing period. Reference the issue (`Refs #12`,
  `Closes #12`) in the body.
- **Ask the user before every commit and every push.** Show what is in it first.
- Never force-push, never `--no-verify`, never rewrite pushed history.
- `main` is protected on GitHub: no direct pushes, every change lands through a pull request. No
  review approval is required, so a PR can be merged once its checks pass.
- Write everything in the repository in English: code, comments, docs, commit messages, issues.

## Checks

Run the narrowest check for what changed, one at a time, narrowest first:

1. `bunx biome check <changed files>`: lint and format check for the TypeScript files you changed.
   `bun run format` fixes the whole repository with Biome.
2. `bun run typecheck`: after any change in `src/`.
3. `bunx vitest run <test file>`: the one test file for the code you changed. `bun run test` runs all.
4. Rust changes in `src-tauri/`: `bun run rust:fmt`, then `bun run rust:lint` (clippy, warnings are
   errors), then `bun run rust:test`.
5. `bun run lint` checks the whole repository with Biome.
6. `bun run e2e` builds a debug binary with the `e2e` Cargo feature and drives the real app with
   WebdriverIO. Screenshots go to `e2e/artifacts/` (git ignores it). It takes about a minute. Run it
   when you change what the user sees or a flow, and before you ask to ship such an issue. The `e2e`
   feature is for test builds only: never enable it in `app:dev` or `app:build`.
7. `bun run check` runs every check above except `bun run e2e` (it is slow), in sequence. Run it
   before you ask to ship an issue.

When a change puts text or a status mark on a different surface token (paper, raised, sunk, wash, a
tint), re-measure that pair and update docs/design/contrast.md in the same change: 4.5:1 for text,
3:1 for marks, including hover. `bun scripts/contrast.ts` measures every pair in use and fails on a miss.

The pre-commit hook (`.githooks/pre-commit`) runs automatically on every commit. It checks staged
files with Biome and, when a staged file is under `src-tauri/`, runs `cargo fmt --check` and
`cargo clippy`. It never changes files. `bun install` turns the hook on. Never bypass it: fix the
error and commit again.
