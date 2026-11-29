// Runs after next build: writes the build id to out/version.json
// and verifies the same id is embedded in the page HTML.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const buildId = readFileSync(".next/BUILD_ID", "utf8").trim();

// The update script is inlined in the HTML, so the id must appear in index.html
const embedded = readFileSync(join("out", "index.html"), "utf8").includes(`"${buildId}"`);

if (!embedded) {
  console.error(`write-version: build id "${buildId}" not found in out/index.html`);
  process.exit(1);
}

writeFileSync("out/version.json", JSON.stringify({ buildId }) + "\n");
console.log(`write-version: out/version.json -> ${buildId}`);
