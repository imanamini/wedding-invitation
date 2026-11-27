/** @type {import('next').NextConfig} */
const nextConfig = {
  // خروجی کاملاً استاتیک (پوشه‌ی out) — روی هر هاستی قابل آپلود است
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
