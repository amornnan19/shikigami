import { join } from "node:path";
import { fakeProviderDir, prepareFakeProviders } from "./fake-providers";
import { createConfig, dataRoot } from "./wdio.shared";

const config = createConfig(
  ["routine-approval.e2e.ts"],
  join(dataRoot, "routine-approval"),
  undefined,
  {
    SHIKIGAMI_PROVIDER_PATH: fakeProviderDir,
    SHIKIGAMI_APPROVAL_SECONDS: "8",
  },
);
const prepare = config.onPrepare as () => void;
config.onPrepare = () => {
  prepare();
  prepareFakeProviders();
};

export { config };
