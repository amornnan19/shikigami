# Plan: issue #107, call agents shikigami in the app's text

## Goal

Every string the user reads in the app says "shikigami" where it means an agent, matching the
product's theme. Code, database, events, logs and developer docs keep "agent".

## Decisions

- Word: "shikigami", same form singular and plural, lower case inside a sentence, capitalised at
  the start of a sentence, a heading or a button label ("Shikigami", "New shikigami", "Delete this
  shikigami?"). Possessive "shikigami's". Articles: "a shikigami".
- Scope: all user-facing text in `src/` (labels, headings, buttons, placeholders, tooltips,
  `aria-label`s, empty states, notices, confirmations) and every Rust string that reaches the UI
  (error messages, notices, attention messages, validation messages, approval card text, turn
  notices). Examples: "New agent" → "New shikigami"; sidebar heading "Agents" → "Shikigami";
  "Agent list" → "Shikigami list"; "Former member" stays; "Former agent" (if any) → "Former
  shikigami".
- Unchanged: identifiers, file and module names, database columns, event names, log lines, code
  comments (there are none), docs under `docs/` and `.claude/`, error codes, CLI-facing text, the
  word "subagent" shown for Claude Code's own subagents (it is the CLI's term), and the prompts and
  briefings sent to Claude Code (the model is told about "agents"/"members"; changing those changes
  behaviour).
- Tests: update vitest and Rust tests that assert on changed strings; update e2e selectors and
  assertions that match text.

## Done

- `grep -rnwiE 'agents?' src --include='*.tsx' --include='*.ts'` shows no user-facing string
  (identifiers, imports, types and test names may remain; list any remaining string hits and why).
- Same check for Rust messages that reach the UI.
- `bun run check`; `bun run e2e` 3/3; screenshots of the sidebar, the new shikigami dialog,
  shikigami settings and an approval card.
