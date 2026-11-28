import { openingConfig } from "./wdio.opening";

export function stillsConfig(theme: "light" | "dark") {
  process.env.SHIKIGAMI_E2E_THEME = theme;
  return openingConfig(`opening-${theme}`, ["opening-stills.e2e.ts"], 120000, {
    SHIKIGAMI_E2E_THEME: theme,
  });
}
