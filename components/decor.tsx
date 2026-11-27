/* تزئینات کارت — همه به صورت SVG ساخته شده‌اند (بدون فایل تصویری خارجی). */

type SvgProps = { className?: string };

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(1);
const rad = (d: number) => (d * Math.PI) / 180;

/* ───────── شاخه‌ی گل خشک ───────── */

const PETALS = ["#e9cf9f", "#dcb777", "#c99a55", "#f1dfbb", "#b98a4a"];
const STEM = "#8b6b47";

export function DriedFlower({
  className,
  seed = 7,
}: SvgProps & { seed?: number }) {
  const r = rng(seed);
  const stems: { d: string; w: number }[] = [];
  const flowers: { x: number; y: number; s: number; c: number; rot: number }[] =
    [];

  const grow = (
    x: number,
    y: number,
    angle: number,
    len: number,
    depth: number,
  ) => {
    const bend = (r() - 0.5) * 24;
    const ex = x + Math.cos(rad(angle)) * len;
    const ey = y + Math.sin(rad(angle)) * len;
    const cx = x + Math.cos(rad(angle + bend)) * len * 0.55;
    const cy = y + Math.sin(rad(angle + bend)) * len * 0.55;
    stems.push({
      d: `M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`,
      w: 0.5 + depth * 0.55,
    });

    if (depth === 0) {
      const n = 2 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        flowers.push({
          x: ex + (r() - 0.5) * 13,
          y: ey + (r() - 0.5) * 13,
          s: 3.1 + r() * 2.1,
          c: Math.floor(r() * PETALS.length),
          rot: r() * 72,
        });
      }
      return;
    }

    const kids = depth >= 3 ? 4 : 2 + Math.floor(r() * 2);
    for (let i = 0; i < kids; i++) {
      const t = 0.35 + (i / kids) * 0.6;
      // نقطه‌ای روی منحنی
      const px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * ex;
      const py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * ey;
      const side = i % 2 === 0 ? -1 : 1;
      grow(
        px,
        py,
        angle + side * (22 + r() * 26),
        len * (0.5 + r() * 0.16),
        depth - 1,
      );
    }
    // ادامه‌ی شاخه‌ی اصلی
    grow(ex, ey, angle + (r() - 0.5) * 18, len * 0.5, depth - 1);
  };

  grow(128, 458, -100, 205, 3);

  return (
    <svg
      className={className}
      viewBox="0 0 220 460"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke={STEM} strokeLinecap="round">
        {stems.map((s, i) => (
          <path key={i} d={s.d} strokeWidth={s.w} />
        ))}
      </g>
      {flowers.map((fl, i) => (
        <g
          key={i}
          transform={`translate(${f(fl.x)} ${f(fl.y)}) rotate(${f(fl.rot)})`}
        >
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cx={0}
              cy={-fl.s * 0.62}
              rx={fl.s * 0.5}
              ry={fl.s * 0.68}
              transform={`rotate(${a})`}
              fill={PETALS[fl.c]}
              stroke="#a47b45"
              strokeWidth={0.25}
            />
          ))}
          <circle r={fl.s * 0.3} fill="#9a7140" />
        </g>
      ))}
    </svg>
  );
}

/* ───────── شاخه‌ی برگ ───────── */

export function LeafBranch({
  className,
  mono,
}: SvgProps & { /** رنگ تک‌رنگ برای حالت پس‌زمینه */ mono?: string }) {
  // ساقه: منحنی درجه سه از پایین-چپ به بالا-راست
  const P = [
    [22, 352],
    [70, 250],
    [120, 150],
    [150, 12],
  ];
  const pt = (t: number) => {
    const u = 1 - t;
    const x =
      u * u * u * P[0][0] +
      3 * u * u * t * P[1][0] +
      3 * u * t * t * P[2][0] +
      t * t * t * P[3][0];
    const y =
      u * u * u * P[0][1] +
      3 * u * u * t * P[1][1] +
      3 * u * t * t * P[2][1] +
      t * t * t * P[3][1];
    return [x, y];
  };
  const tangent = (t: number) => {
    const [x1, y1] = pt(Math.max(0, t - 0.01));
    const [x2, y2] = pt(Math.min(1, t + 0.01));
    return (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  };

  const leaves: { x: number; y: number; rot: number; len: number }[] = [];
  const N = 9;
  for (let i = 0; i < N; i++) {
    const t = 0.14 + (i / N) * 0.8;
    const [x, y] = pt(t);
    const side = i % 2 === 0 ? -1 : 1;
    leaves.push({
      x,
      y,
      rot: tangent(t) + side * (38 - i * 1.5),
      len: 74 - i * 4.2,
    });
  }
  const [tx, ty] = pt(1);
  leaves.push({ x: tx, y: ty + 4, rot: tangent(1), len: 0 });

  const leafPath = (L: number) => {
    const w = L * 0.2;
    return {
      full: `M0 0C${f(L * 0.28)} ${f(-w)} ${f(L * 0.7)} ${f(-w)} ${f(L)} 0C${f(L * 0.7)} ${f(w)} ${f(L * 0.28)} ${f(w)} 0 0Z`,
      half: `M0 0C${f(L * 0.28)} ${f(-w)} ${f(L * 0.7)} ${f(-w)} ${f(L)} 0Z`,
    };
  };

  const fill = mono ?? "#dcd6b8";
  const shade = mono ?? "#a9a47c";
  const line = mono ?? "#8f8a63";

  return (
    <svg
      className={className}
      viewBox="0 0 200 364"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={`M${P[0][0]} ${P[0][1]}C${P[1][0]} ${P[1][1]} ${P[2][0]} ${P[2][1]} ${P[3][0]} ${P[3][1]}`}
        fill="none"
        stroke={line}
        strokeWidth={mono ? 2.4 : 1.8}
        strokeLinecap="round"
      />
      {leaves.map((l, i) => {
        const L = l.len || 40;
        const p = leafPath(L);
        return (
          <g
            key={i}
            transform={`translate(${f(l.x)} ${f(l.y)}) rotate(${f(l.rot)})`}
          >
            <path
              d={p.full}
              fill={fill}
              stroke={line}
              strokeWidth={mono ? 0 : 0.7}
            />
            {!mono && <path d={p.half} fill={shade} opacity={0.42} />}
            {!mono && (
              <path
                d={`M0 0L${f(L * 0.94)} 0`}
                stroke={line}
                strokeWidth={0.6}
                opacity={0.8}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* ───────── مهر مومی طلایی ───────── */

export function WaxSeal({ className }: SvgProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="seal-body" cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor="#f7e7ae" />
          <stop offset="0.45" stopColor="#d9bb6a" />
          <stop offset="1" stopColor="#a8873c" />
        </radialGradient>
        <radialGradient id="seal-inner" cx="40%" cy="34%" r="75%">
          <stop offset="0" stopColor="#efd992" />
          <stop offset="1" stopColor="#c2a152" />
        </radialGradient>
      </defs>
      <path
        d="M50 4c9-2 15 4 22 6 8 2 13 7 15 15 2 7 9 12 8 21-1 8 1 15-4 22-4 6-6 14-14 17-7 3-12 10-21 10-8 0-14-5-21-7-8-3-14-7-17-15-2-7-9-12-8-21 1-8-1-15 4-22 4-6 6-14 14-17 7-3 13-8 22-9z"
        fill="url(#seal-body)"
      />
      <circle cx="50" cy="50" r="31" fill="url(#seal-inner)" />
      <circle
        cx="50"
        cy="50"
        r="31"
        fill="none"
        stroke="#9c7c35"
        strokeOpacity="0.55"
        strokeWidth="1.4"
      />
      <path
        d="M50 68C34 57 31 47 35 40c4-6 12-5 15 2 3-7 11-8 15-2 4 7 1 17-15 28z"
        fill="none"
        stroke="#8f7030"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M50 66.500C35.500 56 33 47 36.500 41c3.500-5 10.500-4 13.500 3"
        fill="none"
        stroke="#fbeebd"
        strokeOpacity="0.7"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ───────── عمارت کم‌رنگ پس‌زمینه ───────── */

export function Manor({ className }: SvgProps) {
  const win = (x: number, y: number, w = 16, h = 34) =>
    `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z`;
  const cypress = (x: number, base: number, h: number, w: number) =>
    `M${x} ${base}C${x - w} ${base - h * 0.35} ${x - w * 0.5} ${base - h * 0.8} ${x} ${base - h}C${x + w * 0.5} ${base - h * 0.8} ${x + w} ${base - h * 0.35} ${x} ${base}Z`;

  return (
    <svg
      className={className}
      viewBox="0 0 600 420"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="#7c6a60">
        {/* بدنه‌ی اصلی */}
        <path
          fillRule="evenodd"
          d={
            "M150 400V210h300v190Z" +
            [180, 222, 264, 320, 362, 404].map((x) => win(x, 240)).join("") +
            [180, 222, 264, 320, 362, 404]
              .map((x) => win(x, 320, 16, 44))
              .join("")
          }
        />
        <path d="M138 212l162-62 162 62Z" />
        {/* برج */}
        <path
          fillRule="evenodd"
          d={"M270 150V70h60v80Z" + win(292, 90, 16, 36)}
        />
        <path d="M262 72l38-46 38 46Z" />
        {/* بال‌ها */}
        <path
          fillRule="evenodd"
          d={
            "M60 400V270h90v130Z" +
            win(78, 296, 14, 40) +
            win(112, 296, 14, 40)
          }
        />
        <path d="M52 272l53-30 53 30Z" />
        <path
          fillRule="evenodd"
          d={
            "M450 400V270h90v130Z" +
            win(468, 296, 14, 40) +
            win(502, 296, 14, 40)
          }
        />
        <path d="M442 272l53-30 53 30Z" />
        {/* سروها */}
        <path d={cypress(30, 402, 190, 22)} />
        <path d={cypress(574, 402, 210, 24)} />
        <path d={cypress(122, 402, 120, 16)} />
        <path d={cypress(478, 402, 130, 17)} />
        <path d="M0 398h600v22H0Z" />
      </g>
    </svg>
  );
}
