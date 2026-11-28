<p align="center">
  <img src="src-tauri/icons/128x128.png" alt="" width="96" height="96">
</p>

# 式神 Shikigami

Coding agents on your Mac, each in its own folder, under a sandbox. Everything stays on this
computer.

<p align="center">
  <img src="docs/images/home-light.png" alt="The Shikigami home screen in the light theme" width="49%">
  <img src="docs/images/home-dark.png" alt="The Shikigami home screen in the dark theme" width="49%">
</p>

## What it is

Shikigami is a macOS app that runs coding agents on this computer. Each agent, called a shikigami,
works in its own folder, under a sandbox, and can run on a schedule or hand work to another agent.
Agents run on the Claude Code CLI. Your chats, settings and agent folders are stored on this Mac,
and Shikigami has no cloud service of its own.

## Features

- **Shikigami with their own folders.** Make as many as you like. Each has its own conversation,
  instructions (a `CLAUDE.md` in its folder) and workspace.
- **Group chats.** Put several shikigami in one chat, @mention the one you want, and let the lead
  hand work on to the others. Runaway hand-offs stop by themselves.
- **Approvals.** When an agent wants to do something risky, a card appears in the chat with what it
  wants to run and where. Allow it once or deny it. No answer means deny, and every answer is kept
  with the conversation.
- **Routines.** Give an agent a task and a schedule: once, every day, every few hours or every
  week. Results appear in the agent's chat. Routines run while Shikigami is open.
- **Paper figures.** Each shikigami is a small paper figure. When an agent runs subagents, they
  appear as figures beside it.

## Safety

- An agent reads and writes only inside its own folder (and the temporary folder for writes).
- Shell commands run inside a sandbox with no network, and every one asks first.
- Web fetches, web searches and any other tool beyond reading, searching and editing files in the
  folder ask first.
- Never allowed, even if you say yes: reading SSH and cloud credentials, keychains, browser
  profiles, Mail and Messages data, shell history, other agents' folders or Shikigami's own data;
  writing outside the folder; running a command outside the sandbox.
- Agents do not load your own Claude Code settings, memory, hooks, plugins or MCP servers.
- If the sandbox cannot start, the agent does not run.
- Nothing leaves your Mac except what goes to Claude and to the sites you allow an agent to use.
  Secrets such as an API key are kept in the macOS Keychain.

## Requirements

- macOS 13 or later, on Apple silicon
- [Claude Code](https://code.claude.com) 2.1.314 or newer, installed on this Mac. Shikigami runs the
  CLI exactly as published and never changes it.
- A Claude subscription or an Anthropic API key

## Install and first run

`bun run app:build` (see below) writes the app and a disk image to
`src-tauri/target/release/bundle/`:

- `macos/Shikigami.app`
- `dmg/Shikigami_<version>_<arch>.dmg`

The build is not signed, so macOS blocks it the first time. Right-click `Shikigami.app` in Finder,
choose **Open**, then choose **Open** again. Or open **System Settings > Privacy & Security** and
choose **Open Anyway** for Shikigami.

Then choose how agents sign in to Claude. The Claude card on the home screen and Settings both show
the choice.

- **Claude subscription.** Agents use their own Claude Code config folder inside Shikigami's data
  folder, so it needs a one-time sign-in. Settings shows the exact command with a copy button; with
  the default data folder it is
  `CLAUDE_CONFIG_DIR="$HOME/Library/Application Support/com.amornnan.shikigami/claude" claude auth login`. Run it
  in Terminal and finish the sign-in with Anthropic, then choose **Check again**. Shikigami never
  sees your Claude sign-in.
- **API key.** Choose **API key** and add your key. It is stored in the macOS Keychain and is not
  visible to any command an agent runs.

Anthropic usage note: use your own subscription or your own API key, billed to you. Shikigami never
pays for, resells or pools usage. Subscription limits assume ordinary individual use, so heavy
unattended automation, such as routines or agents messaging each other, should use an API key.
See [Anthropic's legal and compliance page](https://code.claude.com/docs/en/legal-and-compliance).

## Build from source

You need [Bun](https://bun.sh), [Rust](https://www.rust-lang.org/tools/install) and the Xcode command
line tools (`xcode-select --install`).

```sh
bun install          # install dependencies
bun run app:dev      # run the app in development mode
bun run app:build    # build the packaged app
bun run check        # lint, typecheck and run all tests
bun run e2e          # build a test binary and drive the real app (about a minute)
```

## License

Shikigami is licensed under the PolyForm Noncommercial License 1.0.0, see [LICENSE](LICENSE).
Non-commercial use is free. For commercial use, open an issue in this repository to ask about a
licence.

## Third-party notices

The software and fonts Shikigami is built on, with their licenses, are listed in [NOTICE](NOTICE).
`bun run notice` regenerates it.
