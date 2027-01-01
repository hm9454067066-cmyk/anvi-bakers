import { writeFile, mkdir } from "node:fs/promises";
import { BUSINESS, CATALOGUE } from "../src/anvi-ai/business.mjs";
await mkdir("dist",{recursive:true});
await writeFile("dist/anvi-ai-catalogue.json",JSON.stringify({business:BUSINESS,products:CATALOGUE}));
