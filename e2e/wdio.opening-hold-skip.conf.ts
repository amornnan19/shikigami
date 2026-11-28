import { openingConfig } from "./wdio.opening";

export const config = openingConfig("opening-hold-skip", ["opening-hold-skip.e2e.ts"], 12000);
