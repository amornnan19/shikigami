import { openingConfig } from "./wdio.opening";

export const config = openingConfig("opening-skip-click", ["opening-skip-click.e2e.ts"], 15000);
