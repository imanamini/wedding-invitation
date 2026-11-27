import { invitation as inv } from "@/lib/invitation";
import { Cover } from "@/components/Cover";
import { Gallery } from "@/components/Gallery";
import { Reveal } from "@/components/Reveal";
import { CopyAddress } from "@/components/CopyAddress";
import { MusicButton } from "@/components/MusicButton";
import { Countdown } from "@/components/Countdown";
import { AutoScroll } from "@/components/AutoScroll";
import { DriedFlower, LeafBranch, Manor, WaxSeal } from "@/components/decor";
import {
  BaladLogo,
  GoogleMapsLogo,
  NeshanLogo,
  WazeLogo,
} from "@/components/NavLogos";

const navApps = [
  { key: "google", label: "گوگل مپ", en: "Google Maps", Logo: GoogleMapsLogo },
  { key: "neshan", label: "نشان", en: "Neshan", Logo: NeshanLogo },
  { key: "balad", label: "بلد", en: "Balad", Logo: BaladLogo },
  { key: "waze", label: "ویز", en: "Waze", Logo: WazeLogo },
] as const;

export default function Page() {
  const apps = navApps.filter((a) => inv.navigation[a.key]);

  return (
    <>
      <Cover
        groom={inv.groom}
        bride={inv.bride}
        subtitle={inv.cover.subtitle}
        button={inv.cover.button}
      />

      <main className="sheet">
        {/* ───── هیرو ───── */}
        <section className="hero">
          <LeafBranch className="bg-leaf bg-leaf--hero" mono="#b9a184" />
          <Manor className="bg-manor" />

          <Reveal>
            <p className="hero-date" dir="ltr">
              {inv.hero.date}
            </p>
            <p className="hero-heading" dir="ltr">
              {inv.hero.heading}
            </p>
            <h1 className="hero-names" dir="ltr">
              <span>{inv.groom}</span>
              <span className="amp">&amp;</span>
              <span>{inv.bride}</span>
            </h1>
          </Reveal>

          <Reveal className="polaroid-wrap" delay={150}>
            <div className="polaroid">
              <span className="tape" />
              <div className="polaroid-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={inv.hero.photo}
                  alt={`${inv.groom} و ${inv.bride}`}
                  fetchPriority="high"
                />
              </div>
              <WaxSeal className="seal" />
            </div>
            <DriedFlower className="hero-flower" seed={11} />
          </Reveal>
        </section>

        {/* ───── کارت اطلاعات مراسم ───── */}
        <section className="details">
          <Reveal className="card-wrap">
            <div className="card">
              <p className="message">{inv.message}</p>

              <div className="ornament" aria-hidden="true">
                <span />❦<span />
              </div>

              <div
                className="date"
                aria-label={`${inv.date.weekday} ${inv.date.day} ${inv.date.month} ${inv.date.year}، ${inv.date.time}`}
              >
                <div className="date-side">{inv.date.weekday}</div>
                <div className="date-main">
                  <span className="date-day">{inv.date.day}</span>
                  <span className="date-month">
                    {inv.date.month} {inv.date.year}
                  </span>
                </div>
                <div className="date-side">{inv.date.time}</div>
              </div>
              <p className="time-note">{inv.date.timeNote}</p>

              <div className="venue">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 21s-6.500-5.600-6.500-10.700a6.500 6.500 0 0 1 13 0C18.500 15.400 12 21 12 21z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.400"
                  />
                  <circle
                    cx="12"
                    cy="10.300"
                    r="2.300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.400"
                  />
                </svg>
                <h2 className="venue-name">{inv.venue.name}</h2>
                <p className="venue-address">{inv.venue.address}</p>
              </div>

              <Countdown
                start={inv.event.start}
                end={inv.event.end}
                title={`جشن عروسی ${inv.event.namesFa}`}
                location={`${inv.venue.name} — ${inv.venue.address}`}
              />
            </div>

            <LeafBranch className="card-leaf" />
            <DriedFlower className="card-flower" seed={23} />
          </Reveal>
        </section>

        {/* ───── مسیریابی ───── */}
        {apps.length > 0 && (
          <section className="nav">
            <Reveal>
              <h2 className="section-title section-title--fa">مسیریابی</h2>
              <p className="section-sub">
                برای رسیدن به {inv.venue.name}، اپلیکیشن مسیریاب خود را انتخاب
                کنید
              </p>

              <ul className="nav-grid">
                {apps.map(({ key, label, en, Logo }) => (
                  <li key={key}>
                    <a
                      className="nav-app"
                      href={inv.navigation[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`مسیریابی با ${label}`}
                    >
                      <Logo className="nav-logo" />
                      <span className="nav-label">{label}</span>
                      <span className="nav-en" dir="ltr">
                        {en}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <CopyAddress text={inv.venue.address} />
            </Reveal>
          </section>
        )}

        {/* ───── گالری ───── */}
        <section className="gallery">
          <LeafBranch className="bg-leaf bg-leaf--gallery" mono="#b9a184" />
          <Reveal>
            <h2 className="section-title" dir="ltr">
              {inv.galleryTitle}
            </h2>
            <Gallery images={inv.gallery} />
          </Reveal>
        </section>

        <footer className="footer" dir="ltr">
          <span className="footer-names">
            {inv.groom} <span className="amp">&amp;</span> {inv.bride}
          </span>
          <span className="footer-date">{inv.hero.date}</span>
        </footer>
      </main>

      {inv.music && <MusicButton src={inv.music} />}
      {inv.autoScrollSpeed > 0 && <AutoScroll speed={inv.autoScrollSpeed} />}
    </>
  );
}
