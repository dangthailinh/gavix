import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import SwaggerParser from "@apidevtools/swagger-parser";
import openapiTS, { astToString } from "openapi-typescript";

const input = new URL("../packages/api-contract/openapi.yaml", import.meta.url);
const output = new URL("../packages/api-contract/generated.ts", import.meta.url);
await SwaggerParser.validate(fileURLToPath(input));
const generated = astToString(await openapiTS(input));
if (process.argv.includes("--write")) {
  await writeFile(output, generated);
  console.log("Generated API types from the canonical OpenAPI contract.");
} else {
  const current = await readFile(output, "utf8");
  if (current.replaceAll("\r\n", "\n") !== generated.replaceAll("\r\n", "\n")) {
    throw new Error("API types are stale. Run pnpm contracts:generate and commit the result.");
  }
  console.log("OpenAPI valid; generated types are current.");
}
