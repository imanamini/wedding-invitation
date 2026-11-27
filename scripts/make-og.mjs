// تصویر پیش‌نمایش لینک (Open Graph) را می‌سازد: عکس + «Iman ♥ Mobina» پایین تصویر.
// اجرا: node scripts/make-og.mjs <مسیر عکس> [موقعیت برش: north|center|south|...]
// خروجی: public/og.jpg (۱۲۰۰×۶۳۰)
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const [src, position = "attention"] = process.argv.slice(2);
if (!src) {
  console.error("usage: node scripts/make-og.mjs <photo> [position]");
  process.exit(1);
}

const W = 1200;
const H = 630;
const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
// متن «Iman ♥ Mobina» به صورت مسیر برداری (Cormorant Garamond) در og-title.svg ذخیره شده است
const titleWidth = 560;
const title = await sharp(root("scripts/og-title.svg"), { density: 300 })
  .resize({ width: titleWidth })
  .png()
  .toBuffer({ resolveWithObject: true });

const shade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.62"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`,
);

const info = await sharp(src)
  .rotate()
  .resize(W, H, { fit: "cover", position })
  .composite([
    { input: shade },
    {
      input: title.data,
      left: Math.round((W - titleWidth) / 2),
      top: H - title.info.height - 44,
    },
  ])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(root("public/og.jpg"));

console.log("public/og.jpg", `${info.width}x${info.height}`, Math.round(info.size / 1024) + "KB");
