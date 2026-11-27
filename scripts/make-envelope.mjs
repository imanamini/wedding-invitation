// پاکت برجسته‌ی صفحه‌ی اول را می‌سازد و در public/envelope.webp ذخیره می‌کند.
// اجرا: node scripts/make-envelope.mjs
import sharp from "sharp";

const W = 560;
const H = 1060;
const APEX = [W / 2, H * 0.53];

let seed = 20261217;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const f = (n) => Number(n.toFixed(1));
const rad = (d) => (d * Math.PI) / 180;

const fills = []; // شکل‌های توپر (گلبرگ، برگ)
const strokes = []; // ساقه‌ها
const details = []; // خطوط ظریف (رگبرگ، مرز گلبرگ)

const petal = (cx, cy, r, w, rot) => {
  const d = `M0 0C${f(-w)} ${f(-r * 0.3)} ${f(-w * 1.05)} ${f(-r * 0.92)} 0 ${f(-r)}C${f(w * 1.05)} ${f(-r * 0.92)} ${f(w)} ${f(-r * 0.3)} 0 0Z`;
  const tf = `transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})"`;
  fills.push(`<path d="${d}" ${tf}/>`);
  details.push(`<path d="${d}" ${tf}/>`);
  if (r > 24) details.push(`<path d="M0 ${f(-r * 0.3)}L0 ${f(-r * 0.7)}" ${tf}/>`);
};

const flower = (cx, cy, r, rot = 0) => {
  const n = r > 30 ? 9 : r > 18 ? 7 : 5;
  for (let i = 0; i < n; i++)
    petal(cx, cy, r, (r * 2.4) / n, rot + (360 / n) * i);
  if (r > 16) {
    const m = n - 2;
    for (let i = 0; i < m; i++)
      petal(cx, cy, r * 0.62, (r * 1.7) / m, rot + 20 + (360 / m) * i);
  }
  if (r > 30)
    for (let i = 0; i < 5; i++) petal(cx, cy, r * 0.36, r * 0.2, rot + 72 * i);
  fills.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.13)}"/>`);
  details.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.13)}"/>`);
};

const leaf = (x, y, len, rot) => {
  const w = len * 0.36;
  const d = `M0 0Q${f(len * 0.45)} ${f(-w)} ${f(len)} 0Q${f(len * 0.45)} ${f(w)} 0 0Z`;
  const tf = `transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"`;
  fills.push(`<path d="${d}" ${tf}/>`);
  details.push(`<path d="M${f(len * 0.08)} 0L${f(len * 0.9)} 0" ${tf}/>`);
};

/** شاخه‌ای خمیده با برگ‌های متناوب؛ در انتها غنچه یا گل کوچک */
const spray = (x, y, angle, len, { leafLen = 28, gap = 15, bend = 14, tip = "bud" } = {}) => {
  const a = rad(angle);
  const ex = x + Math.cos(a) * len;
  const ey = y + Math.sin(a) * len;
  const side = rnd() > 0.5 ? 1 : -1;
  const cx = x + Math.cos(a) * len * 0.5 + Math.cos(a + Math.PI / 2) * bend * side;
  const cy = y + Math.sin(a) * len * 0.5 + Math.sin(a + Math.PI / 2) * bend * side;
  strokes.push(`<path d="M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}"/>`);
  const n = Math.floor(len / gap);
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 0.4);
    if (t < 0.18) continue;
    const u = 1 - t;
    const px = u * u * x + 2 * u * t * cx + t * t * ex;
    const py = u * u * y + 2 * u * t * cy + t * t * ey;
    const tx = 2 * u * (cx - x) + 2 * t * (ex - cx);
    const ty = 2 * u * (cy - y) + 2 * t * (ey - cy);
    const dir = (Math.atan2(ty, tx) * 180) / Math.PI;
    const s = i % 2 ? 1 : -1;
    leaf(px, py, leafLen * (1.08 - t * 0.5), dir + s * (38 + rnd() * 10));
  }
  if (tip === "flower") flower(ex, ey, 12 + rnd() * 4, rnd() * 72);
  else leaf(ex, ey, leafLen * 0.7, angle);
};

/** دسته‌گل؛ dir = 1 یعنی شاخه‌ها رو به پایین باز می‌شوند (بالای پاکت) */
const bouquet = (cx, cy, dir) => {
  const A = (deg) => (dir === 1 ? deg : -deg);
  [
    [90, 132, "bud"], [68, 122, "flower"], [112, 122, "flower"],
    [46, 128, "bud"], [134, 128, "bud"], [24, 138, "flower"], [156, 138, "flower"],
    [6, 150, "bud"], [174, 150, "bud"], [-14, 112, "bud"], [194, 112, "bud"],
  ].forEach(([ang, len, tip]) =>
    spray(cx, cy + dir * 6, A(ang), len, { tip, leafLen: 27, gap: 15 }),
  );
  [[-150, 30, 15], [150, 30, 15], [-44, 74, 14], [44, 74, 14], [-112, 66, 12], [112, 66, 12], [0, 104, 13]].forEach(
    ([dx, dy, r]) => flower(cx + dx, cy + dir * dy, r, rnd() * 72),
  );
  flower(cx - 112, cy + dir * 22, 23, 10);
  flower(cx + 112, cy + dir * 22, 23, 40);
  flower(cx - 64, cy + dir * 2, 36, 15);
  flower(cx + 64, cy + dir * 2, 36, 50);
  flower(cx, cy - dir * 10, 54, 0);
};

/** ریسه‌ی عمودی کناره‌ها */
const vine = (x, top, bottom, lean) => {
  const steps = 22;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([x + Math.sin(t * Math.PI * 2.2) * 9 + lean * (t - 0.5) * 30, top + (bottom - top) * t]);
  }
  strokes.push(`<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}"/>`);
  pts.forEach(([px, py], i) => {
    if (i === 0) return;
    const s = i % 2 ? 1 : -1;
    const up = i < steps / 2 ? -90 : 90; // برگ‌ها از وسط به دو سر باز می‌شوند
    if (i % 3 === 1) {
      const a = up + s * 58;
      const len = 34 + rnd() * 12;
      spray(px, py, a, len, { tip: "flower", leafLen: 17, gap: 11, bend: 6 });
    } else {
      leaf(px, py, 26 + rnd() * 8, up + s * (40 + rnd() * 14));
    }
    if (i % 6 === 3) flower(px - s * 4, py, 15, rnd() * 72);
  });
  leaf(pts[0][0], pts[0][1], 28, -90);
  leaf(pts[steps][0], pts[steps][1], 28, 90);
};

bouquet(W / 2, 152, 1);
bouquet(W / 2, H - 152, -1);
vine(76, 262, H - 262, -1);
vine(W - 76, 262, H - 262, 1);

const fold = (pts) => `M${pts.map((p) => p.join(" ")).join("L")}`;
const topFold = fold([[0, 0], APEX, [W, 0]]);
const bottomFold = fold([[0, H], APEX, [W, H]]);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <filter id="paper" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4"/>
    <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.26  0 0 0 0.16 0"/>
  </filter>
  <filter id="b1" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.7"/></filter>
  <filter id="b2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.2"/></filter>
  <filter id="b5" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>
  <linearGradient id="base" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f7efe4"/><stop offset="1" stop-color="#efe3d3"/>
  </linearGradient>
  <linearGradient id="flapTop" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f1e6d7"/><stop offset="1" stop-color="#f8f1e7"/>
  </linearGradient>
  <linearGradient id="flapBottom" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#f3e9db"/><stop offset="1" stop-color="#f9f3ea"/>
  </linearGradient>
  <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6b5234" stop-opacity="0.2"/><stop offset="0.07" stop-color="#6b5234" stop-opacity="0"/>
    <stop offset="0.93" stop-color="#6b5234" stop-opacity="0"/><stop offset="1" stop-color="#6b5234" stop-opacity="0.2"/>
  </linearGradient>
  <g id="fills">${fills.join("")}</g>
  <g id="strokes" fill="none" stroke-linecap="round" stroke-linejoin="round">${strokes.join("")}</g>
</defs>

<rect width="${W}" height="${H}" fill="url(#base)"/>

<!-- لبه‌های تا: پایین، سپس بالا که روی بقیه می‌افتد -->
<path d="${bottomFold}Z" fill="url(#flapBottom)"/>
<path d="${bottomFold}" fill="none" stroke="#fff" stroke-width="3" opacity="0.85" transform="translate(0 2)" filter="url(#b1)"/>
<path d="${bottomFold}" fill="none" stroke="#b79c78" stroke-width="1.1" opacity="0.55"/>
<path d="${topFold}" fill="none" stroke="#6b5234" stroke-width="13" opacity="0.3" transform="translate(0 7)" filter="url(#b5)"/>
<path d="${topFold}Z" fill="url(#flapTop)"/>
<path d="${topFold}" fill="none" stroke="#a88a63" stroke-width="1.3" opacity="0.6"/>
<path d="${topFold}" fill="none" stroke="#fff" stroke-width="2" opacity="0.8" transform="translate(0 -2.200)" filter="url(#b1)"/>

<!-- نقش برجسته: سایه، هایلایت، رویه، خطوط -->
<g transform="translate(2.400 3)" opacity="0.4" filter="url(#b2)">
  <use xlink:href="#fills" fill="#7d6240"/><use xlink:href="#strokes" stroke="#7d6240" stroke-width="2.400"/>
</g>
<g transform="translate(-1.300 -1.600)" opacity="0.95" filter="url(#b1)">
  <use xlink:href="#fills" fill="#ffffff"/><use xlink:href="#strokes" stroke="#ffffff" stroke-width="2.200"/>
</g>
<use xlink:href="#fills" fill="#f6eee3"/>
<use xlink:href="#strokes" stroke="#f3e9dc" stroke-width="2"/>
<g fill="none" stroke="#bfa57f" stroke-width="0.6" opacity="0.42" stroke-linecap="round">${details.join("")}</g>

<rect width="${W}" height="${H}" filter="url(#paper)"/>
<rect width="${W}" height="${H}" fill="url(#edge)"/>
</svg>`;

const info = await sharp(Buffer.from(svg), { density: 144 })
  .resize(W * 2, H * 2)
  .webp({ quality: 84 })
  .toFile(new URL("../public/envelope.webp", import.meta.url).pathname);
console.log(info.width, info.height, Math.round(info.size / 1024) + "KB", "shapes:", fills.length);
