// Builds the link preview (Open Graph) image: photo + "Iman ♥ Mobina" along the bottom.
// Usage: node scripts/make-og.mjs <photo path> [--top=crop offset px] [--title-left=px] [--title-width=px]
// Output: public/og.jpg (1200×630)
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const src = args.find((a) => !a.startsWith("--"));
const opt = (name, def) => {
  const a = args.find((x) => x.startsWith(`--${name}=`));
  return a ? Number(a.split("=")[1]) : def;
};
if (!src) {
  console.error("usage: node scripts/make-og.mjs <photo> [--top=N] [--title-left=N] [--title-width=N]");
  process.exit(1);
}

const W = 1200;
const H = 630;
const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));

// The photo is scaled to 1200px wide and cropped at the chosen height
const scaled = await sharp(src).rotate().resize({ width: W }).toBuffer({ resolveWithObject: true });
const maxTop = Math.max(0, scaled.info.height - H);
const top = Math.min(maxTop, Math.max(0, opt("top", Math.round(maxTop / 2))));

// The "Iman ♥ Mobina" text is stored as vector paths (Cormorant Garamond) in og-title.svg
const titleWidth = opt("title-width", 560);
const title = await sharp(root("scripts/og-title.svg"), { density: 300 })
  .resize({ width: titleWidth })
  .png()
  .toBuffer({ resolveWithObject: true });
const titleLeft = opt("title-left", Math.round((W - titleWidth) / 2));

const shade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.66"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`,
);

const info = await sharp(scaled.data)
  .extract({ left: 0, top, width: W, height: Math.min(H, scaled.info.height) })
  .resize(W, H, { fit: "cover" })
  .composite([
    { input: shade },
    { input: title.data, left: titleLeft, top: H - title.info.height - 44 },
  ])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(root("public/og.jpg"));

console.log("public/og.jpg", `${info.width}x${info.height}`, Math.round(info.size / 1024) + "KB", "top:", top);
