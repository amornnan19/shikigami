import { join } from "node:path";
import { createConfig, dataRoot } from "./wdio.shared";

export const config = createConfig(["about.e2e.ts"], join(dataRoot, "about"));
