import { join } from "node:path";
import { fakeProviderDir, prepareFakeProviders, scriptFakeStream } from "./fake-providers";
import { failingStream, figureStream } from "./figure-stream";
import { createConfig, dataRoot } from "./wdio.shared";

export function figureConfig(theme: "light" | "dark") {
  process.env.SHIKIGAMI_E2E_THEME = theme;
  const config = createConfig(["figure.e2e.ts"], join(dataRoot, `figure-${theme}`), undefined, {
    SHIKIGAMI_PROVIDER_PATH: fakeProviderDir,
    SHIKIGAMI_APPROVAL_SECONDS: "120",
    SHIKIGAMI_E2E_THEME: theme,
  });
  const prepare = config.onPrepare as () => void;
  config.onPrepare = () => {
    prepare();
    prepareFakeProviders();
    scriptFakeStream(1, figureStream(8));
    scriptFakeStream(2, failingStream(6));
  };
  return config;
}
