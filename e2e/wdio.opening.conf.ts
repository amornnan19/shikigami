import { openingConfig } from "./wdio.opening";

export const config = openingConfig("opening", ["opening-play.e2e.ts"], 15000);
