import { openingConfig } from "./wdio.opening";

export const config = openingConfig("opening-hold", ["opening-hold.e2e.ts"], 12000);
