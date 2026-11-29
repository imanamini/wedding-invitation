import { siWaze } from "simple-icons";

/**
 * Logos of the navigation apps.
 * Google Maps, Neshan and Balad use the official files in public/logos;
 * Waze comes from the simple-icons package.
 */

type Props = { className?: string };

function ImgLogo({
  className,
  src,
  pad = 0,
}: Props & { src: string; pad?: number }) {
  return (
    <span className={`${className ?? ""} nav-logo--img`} style={{ padding: pad }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" />
    </span>
  );
}

export const GoogleMapsLogo = ({ className }: Props) => (
  <ImgLogo className={className} src="/logos/google.svg" pad={9} />
);

export const NeshanLogo = ({ className }: Props) => (
  <ImgLogo className={className} src="/logos/neshan.svg" pad={5} />
);

export const BaladLogo = ({ className }: Props) => (
  <ImgLogo className={className} src="/logos/balad.png" />
);

export function WazeLogo({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#33ccff" />
      <g transform="translate(9 9) scale(1.25)">
        <path d={siWaze.path} fill="#fff" />
      </g>
    </svg>
  );
}
