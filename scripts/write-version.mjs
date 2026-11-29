// بعد از next build اجرا می‌شود: شناسه‌ی بیلد را در out/version.json می‌نویسد
// و مطمئن می‌شود همان شناسه داخل جاوااسکریپت صفحه جاسازی شده باشد.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const buildId = readFileSync(".next/BUILD_ID", "utf8").trim();

const chunksDir = "out/_next/static/chunks";
const embedded = readdirSync(chunksDir, { recursive: true })
  .filter((f) => String(f).endsWith(".js"))
  .some((f) => readFileSync(join(chunksDir, String(f)), "utf8").includes(buildId));

if (!embedded) {
  console.error(`write-version: build id "${buildId}" not found in client chunks`);
  process.exit(1);
}

writeFileSync("out/version.json", JSON.stringify({ buildId }) + "\n");
console.log(`write-version: out/version.json -> ${buildId}`);
