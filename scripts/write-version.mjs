// بعد از next build اجرا می‌شود: شناسه‌ی بیلد را در out/version.json می‌نویسد
// و مطمئن می‌شود همان شناسه داخل HTML صفحه جاسازی شده باشد.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const buildId = readFileSync(".next/BUILD_ID", "utf8").trim();

// اسکریپت به‌روزرسانی داخل خود HTML است، پس شناسه باید در index.html باشد
const embedded = readFileSync(join("out", "index.html"), "utf8").includes(`"${buildId}"`);

if (!embedded) {
  console.error(`write-version: build id "${buildId}" not found in out/index.html`);
  process.exit(1);
}

writeFileSync("out/version.json", JSON.stringify({ buildId }) + "\n");
console.log(`write-version: out/version.json -> ${buildId}`);
