import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fakeProviderDir, prepareFakeProviders } from "./fake-providers";
import { createConfig, dataRoot, groupsRoot, pickedFolder, pickedParent } from "./wdio.shared";

export function themeConfig(theme: "light" | "dark") {
  process.env.SHIKIGAMI_E2E_THEME = theme;
  const config = createConfig(["theme.e2e.ts"], join(dataRoot, `theme-${theme}`), undefined, {
    SHIKIGAMI_PROVIDER_PATH: fakeProviderDir,
    SHIKIGAMI_APPROVAL_SECONDS: "120",
    SHIKIGAMI_GROUPS_DIR: groupsRoot,
    SHIKIGAMI_E2E_PICK_FOLDER: pickedFolder,
    SHIKIGAMI_E2E_THEME: theme,
    SHIKIGAMI_TZ: "Asia/Tokyo",
  });
  const prepare = config.onPrepare as () => void;
  config.onPrepare = () => {
    prepare();
    rmSync(groupsRoot, { recursive: true, force: true });
    rmSync(pickedParent, { recursive: true, force: true });
    mkdirSync(pickedFolder, { recursive: true });
    writeFileSync(join(pickedFolder, "notes.txt"), "group notes\n");
    prepareFakeProviders();
  };
  return config;
}
