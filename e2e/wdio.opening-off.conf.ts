import { openingConfig } from "./wdio.opening";

export const config = openingConfig("opening", ["opening-off.e2e.ts"], 15000, {}, true);
