import { openingConfig } from "./wdio.opening";

export const config = openingConfig("opening-reduce", ["opening-reduce.e2e.ts"], 10000, {
  SHIKIGAMI_E2E_REDUCE_MOTION: "1",
});
