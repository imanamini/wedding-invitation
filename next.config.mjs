/**
 * شناسه‌ی هر بیلد: در CI همان SHA کامیت است. یک بار در process.env ذخیره می‌شود
 * تا همه‌ی workerهای بیلد دقیقاً همین مقدار را ببینند.
 * این شناسه هم داخل جاوااسکریپت صفحه جاسازی می‌شود و هم در out/version.json نوشته می‌شود
 * (scripts/write-version.mjs) تا کامپوننت AutoUpdate نسخه‌ی کهنه را تشخیص دهد.
 */
process.env.APP_BUILD_ID ||= process.env.GITHUB_SHA || `local-${Date.now()}`;
const buildId = process.env.APP_BUILD_ID;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // خروجی کاملاً استاتیک (پوشه‌ی out) — روی هر هاستی قابل آپلود است
  output: "export",
  images: { unoptimized: true },
  generateBuildId: async () => buildId,
  env: { NEXT_PUBLIC_BUILD_ID: buildId },
};

export default nextConfig;
