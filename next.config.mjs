/**
 * Build id: the commit SHA in CI. Stored once in process.env so every build worker
 * sees exactly the same value.
 * It is embedded in the page and also written to out/version.json
 * (scripts/write-version.mjs) so the AutoUpdate script can detect a stale page.
 */
process.env.APP_BUILD_ID ||= process.env.GITHUB_SHA || `local-${Date.now()}`;
const buildId = process.env.APP_BUILD_ID;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fully static export (the out folder) that can be served from any host
  output: "export",
  images: { unoptimized: true },
  generateBuildId: async () => buildId,
  env: { NEXT_PUBLIC_BUILD_ID: buildId },
};

export default nextConfig;
