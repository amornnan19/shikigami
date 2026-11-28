import { join } from "node:path";
import { fakeProviderDir, prepareFakeProviders } from "./fake-providers";
import { createConfig, dataRoot } from "./wdio.shared";

export function openingConfig(
  name: string,
  specs: string[],
  holdMs: number,
  env: Record<string, string> = {},
  keepData = false,
) {
  const config = createConfig(
    specs,
    join(dataRoot, name),
    undefined,
    {
      SHIKIGAMI_PROVIDER_PATH: fakeProviderDir,
      SHIKIGAMI_E2E_OPENING: "1",
      SHIKIGAMI_E2E_OPENING_HOLD_MS: String(holdMs),
      ...env,
    },
    keepData,
  );
  const prepare = config.onPrepare as () => void;
  config.onPrepare = () => {
    prepare();
    prepareFakeProviders();
  };
  return config;
}
