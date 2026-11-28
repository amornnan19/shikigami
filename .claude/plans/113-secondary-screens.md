# Plan: issue #113, polish dialogs, settings, routines and empty states

## Goal

Bring the secondary screens up to the approved design (`docs/design/washi-direction.html`, the
Components tab and the visual language #112 established) in light and dark.

## Decisions

- Screens: New shikigami and New group dialogs; shikigami settings (all sections: name, colour,
  model, sign-in, instructions, routines, delete); group settings; Claude settings (sign-in mode,
  API key block, the config-dir sign-in hint with Copy and Check again); routines list, history
  and editor (schedule kinds, day toggles, time zone line, API-key notice); delete confirmations;
  first-run and empty states ("No messages yet.", no shikigami, no groups); error and attention
  banners; the subagent and queue empty states if any.
- Use the #112 parts (SidebarParts, button variants, tokens). Form controls (inputs, selects,
  radio groups, toggles, textareas, date and time inputs) get one consistent style: raised paper
  field, hairline border, ink focus ring, error text in the danger text token; the radio shows its
  ring (the review saw a bare dot). Dialogs: raised sheet, mincho title, scrim `bg-shade`, content
  scrolls inside the dialog so the title never scrolls off at the 960x640 minimum window (the
  review saw New group's title under the top edge).
- Empty states: a small hitogata glyph and one short line in muted ink, plus the primary action
  where one exists ("New shikigami").
- Contrast: every new text/surface pair goes through `scripts/contrast.ts` (extend it) and
  `docs/design/contrast.md`.
- No behaviour changes.

## Tests

- Existing e2e green; selectors updated only where markup changed.
- Theme screenshots (light and dark) of each screen above at 960x640, with the paper-colour
  assertion; one shot of each dialog scrolled to its end.

## Done

`bun run check`; `bun run e2e` 3/3; `bun scripts/contrast.ts` exit 0; the colour greps; a design
review of the screenshots.
