/* Card decorations, all drawn as inline SVG (no external image files). */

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

/* ───────── Dried flower sprig ───────── */

export function DriedFlower({ className }: SvgProps & { seed?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src="/decor/dried-flower.webp"
      width={588}
      height={900}
      alt=""
      aria-hidden="true"
      loading="lazy"
      draggable={false}
    />
  );
}

/* ───────── Leaf branch ───────── */

export function LeafBranch({
  className,
  mono,
}: SvgProps & { /** Single color used when drawn as a background */ mono?: string }) {
  if (!mono) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={className}
        src="/decor/leaf-branch.webp"
        width={591}
        height={900}
        alt=""
        aria-hidden="true"
        loading="lazy"
        draggable={false}
      />
    );
  }

  // Stem: a cubic curve from bottom-left to top-right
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

/* ───────── Golden wax seal ───────── */

export function WaxSeal({ className }: SvgProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src="/decor/wax-seal.webp"
      width={420}
      height={429}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}

/* ───────── Faded background manor ───────── */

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
        {/* Main building */}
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
        {/* Tower */}
        <path
          fillRule="evenodd"
          d={"M270 150V70h60v80Z" + win(292, 90, 16, 36)}
        />
        <path d="M262 72l38-46 38 46Z" />
        {/* Wings */}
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
        {/* Cypress trees */}
        <path d={cypress(30, 402, 190, 22)} />
        <path d={cypress(574, 402, 210, 24)} />
        <path d={cypress(122, 402, 120, 16)} />
        <path d={cypress(478, 402, 130, 17)} />
        <path d="M0 398h600v22H0Z" />
      </g>
    </svg>
  );
}
