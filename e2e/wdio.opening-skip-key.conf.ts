import { openingConfig } from "./wdio.opening";

export const config = openingConfig("opening-skip-key", ["opening-skip-key.e2e.ts"], 15000);
