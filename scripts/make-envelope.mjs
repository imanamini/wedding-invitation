// پاکت برجسته‌ی صفحه‌ی اول را می‌سازد و در public/envelope.webp ذخیره می‌کند.
// روش: یک «نقشه‌ی ارتفاع» خاکستری از گل‌ها و برگ‌ها کشیده می‌شود و با فیلتر نورپردازی
// به نقش‌برجسته‌ی گچی تبدیل می‌شود.
// اجرا: node scripts/make-envelope.mjs [مسیر پیش‌نمایش png]
import sharp from "sharp";
import { fileURLToPath } from "node:url";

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
const gray = (v) => {
  const h = Math.max(0, Math.min(255, Math.round(v * 255)))
    .toString(16)
    .padStart(2, "0");
  return `#${h}${h}${h}`;
};

/** لایه‌ها به ترتیب ارتفاع: پایین‌ترها اول کشیده می‌شوند */
const layers = { stems: [], leaves: [], low: [], mid: [], high: [], top: [] };

const petal = (layer, cx, cy, r, w, rot, h) => {
  // گلبرگ پهن با نوک گرد؛ لبه‌ی تیره‌تر = شیار بین گلبرگ‌ها
  const d = `M0 0C${f(-w * 0.9)} ${f(-r * 0.25)} ${f(-w * 1.25)} ${f(-r * 0.8)} ${f(-w * 0.55)} ${f(-r * 0.98)}Q0 ${f(-r * 1.1)} ${f(w * 0.55)} ${f(-r * 0.98)}C${f(w * 1.25)} ${f(-r * 0.8)} ${f(w * 0.9)} ${f(-r * 0.25)} 0 0Z`;
  layers[layer].push(
    `<path d="${d}" transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})" fill="${gray(h)}" stroke="${gray(h * 0.38)}" stroke-width="1.1"/>`,
  );
};

/** گل پُرپَر (شبیه گل صدتومانی) */
const peony = (cx, cy, r, rot = 0) => {
  const ring = (layer, n, rr, h, off) => {
    for (let i = 0; i < n; i++)
      petal(layer, cx, cy, rr * (0.94 + rnd() * 0.12), (rr * 2.9) / n, rot + off + (360 / n) * i + (rnd() - 0.5) * 8, h);
  };
  ring("low", 9, r, 0.5, 0);
  ring("mid", 8, r * 0.76, 0.66, 20);
  ring("high", 6, r * 0.52, 0.82, 8);
  ring("top", 5, r * 0.3, 0.95, 30);
  layers.top.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.09)}" fill="#fff" stroke="${gray(0.45)}" stroke-width="0.8"/>`);
};

/** شکوفه‌ی پنج‌پر کوچک */
const blossom = (cx, cy, r, rot = rnd() * 72) => {
  for (let i = 0; i < 5; i++) petal("mid", cx, cy, r, r * 0.52, rot + 72 * i, 0.62);
  layers.high.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.24)}" fill="${gray(0.95)}" stroke="${gray(0.4)}" stroke-width="0.7"/>`);
};

const leaf = (x, y, len, rot, h = 0.5) => {
  const w = len * 0.27;
  const d = `M0 0C${f(len * 0.25)} ${f(-w * 1.25)} ${f(len * 0.62)} ${f(-w)} ${f(len)} 0C${f(len * 0.62)} ${f(w)} ${f(len * 0.25)} ${f(w * 1.25)} 0 0Z`;
  const tf = `transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"`;
  layers.leaves.push(
    `<path d="${d}" ${tf} fill="${gray(h)}" stroke="${gray(h * 0.4)}" stroke-width="0.9"/>` +
      `<path d="M${f(len * 0.06)} 0L${f(len * 0.92)} 0" ${tf} stroke="${gray(h * 0.45)}" stroke-width="1.1" fill="none"/>`,
  );
};

const bud = (x, y, r) =>
  layers.mid.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${gray(0.7)}" stroke="${gray(0.3)}" stroke-width="0.8"/>`);

/** شاخه‌ای خمیده با برگ‌های متناوب */
const spray = (x, y, angle, len, { leafLen = 24, gap = 13, bend = 14, tip = "leaf", width = 2.4 } = {}) => {
  const a = rad(angle);
  const ex = x + Math.cos(a) * len;
  const ey = y + Math.sin(a) * len;
  const side = rnd() > 0.5 ? 1 : -1;
  const cx = x + Math.cos(a) * len * 0.5 + Math.cos(a + Math.PI / 2) * bend * side;
  const cy = y + Math.sin(a) * len * 0.5 + Math.sin(a + Math.PI / 2) * bend * side;
  layers.stems.push(`<path d="M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}" stroke-width="${width}"/>`);
  const n = Math.floor(len / gap);
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 0.4);
    if (t < 0.16) continue;
    const u = 1 - t;
    const px = u * u * x + 2 * u * t * cx + t * t * ex;
    const py = u * u * y + 2 * u * t * cy + t * t * ey;
    const dir = (Math.atan2(2 * u * (cy - y) + 2 * t * (ey - cy), 2 * u * (cx - x) + 2 * t * (ex - cx)) * 180) / Math.PI;
    const s = i % 2 ? 1 : -1;
    leaf(px, py, leafLen * (1.1 - t * 0.5), dir + s * (36 + rnd() * 12));
  }
  if (tip === "blossom") blossom(ex, ey, 9 + rnd() * 3);
  else if (tip === "bud") bud(ex, ey, 3.4);
  else leaf(ex, ey, leafLen * 0.75, angle);
};

/** دسته‌گل؛ dir = 1 یعنی شاخه‌ها رو به پایین باز می‌شوند (بالای پاکت) */
const bouquet = (cx, cy, dir) => {
  const A = (deg) => (dir === 1 ? deg : -deg);
  [
    [90, 150, "leaf"], [74, 132, "blossom"], [106, 132, "blossom"], [58, 140, "bud"], [122, 140, "bud"],
    [42, 128, "leaf"], [138, 128, "leaf"], [26, 146, "blossom"], [154, 146, "blossom"],
    [10, 160, "leaf"], [170, 160, "leaf"], [-8, 150, "bud"], [188, 150, "bud"],
    [-24, 118, "leaf"], [204, 118, "leaf"],
  ].forEach(([ang, len, tip]) => spray(cx, cy + dir * 4, A(ang), len, { tip, leafLen: 24, gap: 12 }));
  [[-158, 34], [158, 34], [-40, 86], [40, 86], [-118, 74], [118, 74], [0, 118], [-84, 104], [84, 104]].forEach(([dx, dy]) =>
    blossom(cx + dx, cy + dir * dy, 11 + rnd() * 4),
  );
  peony(cx - 124, cy + dir * 20, 24, 10);
  peony(cx + 124, cy + dir * 20, 24, 40);
  peony(cx - 70, cy + dir * 4, 38, 15);
  peony(cx + 70, cy + dir * 4, 38, 50);
  peony(cx, cy - dir * 8, 58, 0);
};

/** ریسه‌ی ظریف کناره‌ها */
const vine = (x, top, bottom, lean) => {
  const steps = 30;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([x + Math.sin(t * Math.PI * 2.4) * 10 + lean * (t - 0.5) * 34, top + (bottom - top) * t]);
  }
  layers.stems.push(`<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}" stroke-width="2.6"/>`);
  pts.forEach(([px, py], i) => {
    if (i === 0 || i === steps) return;
    const s = i % 2 ? 1 : -1;
    const up = i < steps * 0.55 ? -90 : 90; // شاخه‌ها از وسط به دو سر باز می‌شوند
    if (i % 3 === 1) {
      spray(px, py, up + s * 56, 36 + rnd() * 16, {
        tip: i % 6 === 1 ? "blossom" : "bud",
        leafLen: 15,
        gap: 9,
        bend: 7,
        width: 1.8,
      });
    } else {
      leaf(px, py, 20 + rnd() * 7, up + s * (38 + rnd() * 14));
    }
    if (i % 7 === 4) blossom(px - s * 5, py, 13);
  });
  spray(pts[0][0], pts[0][1], -90 + lean * 8, 40, { tip: "leaf", leafLen: 17, gap: 9, bend: 5, width: 1.8 });
  spray(pts[steps][0], pts[steps][1], 90 - lean * 8, 46, { tip: "leaf", leafLen: 17, gap: 9, bend: 5, width: 1.8 });
};

bouquet(W / 2, 150, 1);
bouquet(W / 2, H - 150, -1);
vine(72, 270, H - 270, -1);
vine(W - 72, 270, H - 270, 1);

const tri = (pts) => `M${pts.map((p) => p.join(" ")).join("L")}Z`;
const topFlap = tri([[0, 0], APEX, [W, 0]]);
const bottomFlap = tri([[0, H], APEX, [W, H]]);
const line = (pts) => `M${pts.map((p) => p.join(" ")).join("L")}`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <filter id="relief" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation="1.15" result="soft"/>
    <feColorMatrix in="soft" type="luminanceToAlpha" result="height"/>
    <feDiffuseLighting in="height" surfaceScale="8" diffuseConstant="1.22" lighting-color="#f0e4d3" result="diffuse">
      <feDistantLight azimuth="232" elevation="55"/>
    </feDiffuseLighting>
    <feSpecularLighting in="height" surfaceScale="8" specularConstant="0.55" specularExponent="46" lighting-color="#ffffff" result="spec">
      <feDistantLight azimuth="232" elevation="52"/>
    </feSpecularLighting>
    <feComposite in="diffuse" in2="spec" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>
  </filter>
  <filter id="paper" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="4"/>
    <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.26  0 0 0 0.15 0"/>
  </filter>
  <filter id="b4" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4.5"/></filter>
  <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6b5234" stop-opacity="0.22"/><stop offset="0.06" stop-color="#6b5234" stop-opacity="0"/>
    <stop offset="0.94" stop-color="#6b5234" stop-opacity="0"/><stop offset="1" stop-color="#6b5234" stop-opacity="0.22"/>
  </linearGradient>
  <linearGradient id="tone" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.1"/><stop offset="1" stop-color="#8a6a40" stop-opacity="0.1"/>
  </linearGradient>
</defs>

<!-- نقشه‌ی ارتفاع → نقش‌برجسته -->
<g filter="url(#relief)">
  <rect width="${W}" height="${H}" fill="#000"/>
  <path d="${bottomFlap}" fill="${gray(0.07)}"/>
  <path d="${topFlap}" fill="${gray(0.15)}"/>
  <g fill="none" stroke="${gray(0.5)}" stroke-linecap="round" stroke-linejoin="round">${layers.stems.join("")}</g>
  ${layers.leaves.join("")}${layers.low.join("")}${layers.mid.join("")}${layers.high.join("")}${layers.top.join("")}
</g>

<!-- سایه‌ی لبه‌ی درِ پاکت و خط طلایی تا -->
<path d="${line([[0, 0], APEX, [W, 0]])}" fill="none" stroke="#5e4526" stroke-width="12" opacity="0.34" transform="translate(0 8)" filter="url(#b4)"/>
<path d="${line([[0, 0], APEX, [W, 0]])}" fill="none" stroke="#b0905c" stroke-width="1.2" opacity="0.7"/>
<path d="${line([[0, H], APEX, [W, H]])}" fill="none" stroke="#c4aa80" stroke-width="0.9" opacity="0.55"/>

<rect width="${W}" height="${H}" fill="url(#tone)"/>
<rect width="${W}" height="${H}" filter="url(#paper)"/>
<rect width="${W}" height="${H}" fill="url(#edge)"/>
</svg>`;

const out = fileURLToPath(new URL("../public/envelope.webp", import.meta.url));
const info = await sharp(Buffer.from(svg), { density: 144 }).resize(W * 2, H * 2).webp({ quality: 84 }).toFile(out);
if (process.argv[2]) await sharp(out).resize({ width: 620 }).png().toFile(process.argv[2]);
console.log(info.width, info.height, Math.round(info.size / 1024) + "KB");
