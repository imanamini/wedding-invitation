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

/** گلبرگ نوک‌تیز؛ لبه‌ی تیره‌تر = شیار بین گلبرگ‌ها */
const petal = (layer, cx, cy, r, w, rot, h) => {
  const d = `M0 0C${f(-w)} ${f(-r * 0.28)} ${f(-w * 1.15)} ${f(-r * 0.78)} 0 ${f(-r)}C${f(w * 1.15)} ${f(-r * 0.78)} ${f(w)} ${f(-r * 0.28)} 0 0Z`;
  const tf = `transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})"`;
  layers[layer].push(
    `<path d="${d}" ${tf} fill="${gray(h)}" stroke="${gray(h * 0.36)}" stroke-width="0.8"/>` +
      (r > 9 ? `<path d="M0 ${f(-r * 0.25)}L0 ${f(-r * 0.8)}" ${tf} stroke="${gray(h * 0.7)}" stroke-width="0.7" fill="none"/>` : ""),
  );
};

/** پرچم‌های وسط گل: یک گوی کوچک با حلقه‌ای از دانه‌ها */
const stamens = (cx, cy, r) => {
  const n = Math.max(5, Math.round(r * 1.6));
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n;
    layers.top.push(`<circle cx="${f(cx + Math.cos(a) * r * 0.62)}" cy="${f(cy + Math.sin(a) * r * 0.62)}" r="${f(Math.max(0.9, r * 0.2))}" fill="#fff"/>`);
  }
  layers.top.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.42)}" fill="#fff" stroke="${gray(0.5)}" stroke-width="0.5"/>`);
};

/** گل پُرپَر وسط دسته‌گل */
const peony = (cx, cy, r, rot = 0) => {
  const ring = (layer, n, rr, h, off) => {
    for (let i = 0; i < n; i++)
      petal(layer, cx, cy, rr * (0.9 + rnd() * 0.2), (rr * 2.5) / n, rot + off + (360 / n) * i + (rnd() - 0.5) * 12, h);
  };
  ring("low", 11, r, 0.46, 0);
  ring("low", 10, r * 0.86, 0.56, 17);
  ring("mid", 9, r * 0.7, 0.66, 5);
  ring("mid", 8, r * 0.55, 0.76, 24);
  ring("high", 6, r * 0.4, 0.86, 10);
  stamens(cx, cy, r * 0.2);
};

/** گل بازِ پنج یا شش‌پر با پرچم */
const blossom = (cx, cy, r, rot = rnd() * 72) => {
  const n = r > 12 ? 6 : 5;
  for (let i = 0; i < n; i++) petal("mid", cx, cy, r * (0.93 + rnd() * 0.14), (r * 2.7) / n, rot + (360 / n) * i, 0.62);
  if (r > 12) for (let i = 0; i < n; i++) petal("high", cx, cy, r * 0.58, (r * 1.7) / n, rot + 30 + (360 / n) * i, 0.78);
  stamens(cx, cy, Math.max(2.2, r * 0.26));
};

/** برگ کشیده‌ی نوک‌تیز با رگبرگ */
const leaf = (x, y, len, rot, h = 0.48) => {
  const w = len * 0.27;
  const d = `M0 0C${f(len * 0.2)} ${f(-w * 1.5)} ${f(len * 0.55)} ${f(-w * 1.2)} ${f(len)} 0C${f(len * 0.55)} ${f(w * 1.2)} ${f(len * 0.2)} ${f(w * 1.5)} 0 0Z`;
  const tf = `transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"`;
  layers.leaves.push(
    `<path d="${d}" ${tf} fill="${gray(h)}" stroke="${gray(h * 0.4)}" stroke-width="0.7"/>` +
      `<path d="M${f(len * 0.08)} 0L${f(len * 0.9)} 0" ${tf} stroke="${gray(h * 0.5)}" stroke-width="0.8" fill="none"/>`,
  );
};

/** خوشه‌ی دانه‌های ریز */
const berries = (x, y, angle) => {
  [-26, 0, 26].forEach((da, i) => {
    const a = rad(angle + da);
    const l = 7 + (i === 1 ? 3 : 0);
    const bx = x + Math.cos(a) * l;
    const by = y + Math.sin(a) * l;
    layers.stems.push(`<path d="M${f(x)} ${f(y)}L${f(bx)} ${f(by)}" stroke-width="0.9"/>`);
    layers.mid.push(`<circle cx="${f(bx)}" cy="${f(by)}" r="2.1" fill="${gray(0.78)}" stroke="${gray(0.3)}" stroke-width="0.5"/>`);
  });
};

/** شاخه‌ی ظریف با برگ‌های جفتی */
const spray = (x, y, angle, len, { leafLen = 20, gap = 14, bend = 16, tip = "leaf", width = 1.5 } = {}) => {
  const a = rad(angle);
  const ex = x + Math.cos(a) * len;
  const ey = y + Math.sin(a) * len;
  const side = rnd() > 0.5 ? 1 : -1;
  const cx = x + Math.cos(a) * len * 0.5 + Math.cos(a + Math.PI / 2) * bend * side;
  const cy = y + Math.sin(a) * len * 0.5 + Math.sin(a + Math.PI / 2) * bend * side;
  layers.stems.push(`<path d="M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}" stroke-width="${width}"/>`);
  const n = Math.floor(len / gap);
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 0.5);
    if (t < 0.22) continue;
    const u = 1 - t;
    const px = u * u * x + 2 * u * t * cx + t * t * ex;
    const py = u * u * y + 2 * u * t * cy + t * t * ey;
    const dir = (Math.atan2(2 * u * (cy - y) + 2 * t * (ey - cy), 2 * u * (cx - x) + 2 * t * (ex - cx)) * 180) / Math.PI;
    const L = leafLen * (1.2 - t * 0.55) * (0.85 + rnd() * 0.3);
    const s = i % 2 ? 1 : -1;
    leaf(px, py, L, dir + s * (30 + rnd() * 22));
    if (rnd() < 0.3) leaf(px, py, L * 0.8, dir - s * (34 + rnd() * 16));
  }
  if (tip === "blossom") blossom(ex, ey, 8 + rnd() * 3);
  else if (tip === "berries") berries(ex, ey, angle);
  else leaf(ex, ey, leafLen * 0.85, angle);
};

/** دسته‌گل؛ dir = 1 یعنی شاخه‌ها رو به پایین آویزان‌اند (بالای پاکت) */
const bouquet = (cx, cy, dir) => {
  const A = (deg) => (dir === 1 ? deg : -deg);
  // شاخه‌های آویزان و کناری
  [
    [90, 150, "leaf"], [76, 118, "berries"], [104, 122, "blossom"], [62, 140, "leaf"], [118, 136, "leaf"],
    [44, 126, "blossom"], [136, 128, "berries"], [28, 150, "leaf"], [152, 152, "leaf"],
    [12, 156, "berries"], [168, 158, "blossom"], [-4, 146, "leaf"], [184, 148, "leaf"],
    [-22, 112, "berries"], [202, 114, "leaf"],
  ].forEach(([ang, len, tip]) =>
    spray(cx + (rnd() - 0.5) * 14, cy + dir * 6, A(ang + (rnd() - 0.5) * 8), len * (0.9 + rnd() * 0.2), { tip, leafLen: 21, gap: 14, bend: 18 }),
  );
  [[-150, 44], [150, 44], [-36, 92], [36, 92], [-108, 82], [108, 82], [0, 116], [-70, 108], [70, 108], [-172, 6], [172, 6]].forEach(([dx, dy]) =>
    blossom(cx + dx, cy + dir * dy, 8 + rnd() * 4),
  );
  blossom(cx - 118, cy + dir * 26, 17, 10);
  blossom(cx + 118, cy + dir * 26, 17, 40);
  blossom(cx - 74, cy + dir * 2, 25, 15);
  blossom(cx + 74, cy + dir * 2, 25, 50);
  peony(cx, cy - dir * 10, 52, 0);
};

/** ریسه‌ی بلند و ظریف کناره‌ها */
const vine = (x, top, bottom, lean) => {
  const steps = 15;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([x + Math.sin(t * Math.PI * 2.1 + 0.3) * 13 + lean * (t - 0.5) * 22, top + (bottom - top) * t]);
  }
  // ساقه‌ی اصلی به صورت منحنی نرم
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    d += `Q${f(x0)} ${f((y0 + y1) / 2)} ${f((x0 + x1) / 2)} ${f((y0 + y1) / 2)}T${f(x1)} ${f(y1)}`;
  }
  layers.stems.push(`<path d="${d}" stroke-width="1.9"/>`);
  const tips = ["blossom", "leaf", "berries", "leaf", "blossom", "berries"];
  pts.forEach(([px, py], i) => {
    if (i === steps) return;
    const s = i % 2 ? 1 : -1;
    // شاخه‌ها رو به بالا رشد می‌کنند، مثل یک ساقه‌ی واقعی
    const ang = -90 + s * (40 + rnd() * 24);
    const len = (i < 2 ? 30 : 42) + rnd() * 26;
    spray(px, py, ang, len, { tip: tips[i % tips.length], leafLen: 17, gap: 12, bend: 12, width: 1.3 });
    if (rnd() < 0.55) leaf(px, py, 15 + rnd() * 6, -90 - s * (38 + rnd() * 20));
    if (i % 4 === 2) blossom(px - s * 6, py + 4, 13 + rnd() * 4);
    if (i % 5 === 4) berries(px - s * 4, py, -90 - s * 60);
  });
  spray(pts[0][0], pts[0][1], -90 + lean * 6, 48, { tip: "leaf", leafLen: 16, gap: 11, bend: 5, width: 1.3 });
};

bouquet(W / 2, 148, 1);
bouquet(W / 2, H - 148, -1);
vine(70, 250, H - 215, -1);
vine(W - 70, 250, H - 215, 1);

const tri = (pts) => `M${pts.map((p) => p.join(" ")).join("L")}Z`;
const topFlap = tri([[0, 0], APEX, [W, 0]]);
const bottomFlap = tri([[0, H], APEX, [W, H]]);
const line = (pts) => `M${pts.map((p) => p.join(" ")).join("L")}`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <filter id="relief" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" result="soft"/>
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
  <g fill="none" stroke="${gray(0.55)}" stroke-linecap="round" stroke-linejoin="round">${layers.stems.join("")}</g>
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
