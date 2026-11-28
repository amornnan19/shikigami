# Plan: issue #112, polish the main screens in the new design

## Goal

Make the main screens match the approved design artifact (`docs/design/washi-direction.html`,
v5: the Screens and Components tabs are the reference) in light and dark.

## Decisions

- Reference: build what the Screens tab mock and the Components tab show; where the app has a
  state the artifact does not draw, extend it in the same language. Do not change behaviour.
- Sidebar: the brand row is the wordmark (vermilion seal with the cut-out hitogata + "式神
  Shikigami") instead of the plain "Shikigami" title, so it no longer doubles the section heading;
  section headings "Shikigami" and "Group chats" as in the mock; 44 px rows with 32 px avatars;
  "New shikigami" row as drawn (dashed outline, "+" aligned with avatars); row states: selected,
  running (ink ripple dot), needs you (vermilion label and dot), needs attention (warning dot),
  idle; group rows with 32 px tiles as in the mock.
- Avatars: as the artifact draws them (32 px in the sidebar, 28 px in the chat header, author rows
  per the mock) using the agent colour tokens; no overlap clipping in group headers.
- Chat: user bubble, agent reply with author row, steps group, subagent group, mention chips,
  hand-off markers, notices, routine marker, queue list and resume bar, composer, as in the mock
  and components.
- Approval cards: pending and answered exactly as in the Components tab.
- Paper figure tray: positioned as the artifact shows next to the avatar without clipping or
  overlapping the name (fixes the cramped header placement left from #49).
- Window: remove the empty strip below the content (the app root fills the window height).
- Motion beyond what exists stays for #114.

## Tests

- Existing e2e must stay green; update selectors only where markup changed.
- Screenshots (light and dark via the theme configs): sidebar with every row state, one-to-one
  chat with steps, subagents, an approval card pending and answered, a group chat with mentions and
  a hand-off, the queue and resume bar.

## Done

`bun run check`; `bun run e2e` 3/3; a design review (reviewer with the design-review skill) of the
screenshots against the artifact passes at the bar "matches the approved artifact; no clipping,
overlap or unreadable text in either theme".
