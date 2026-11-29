/**
 * All content of the invitation card lives here.
 * To change texts, photos or navigation links, edit only this file.
 */

export const invitation = {
  /** Final site URL (used for link previews in Telegram, WhatsApp, etc.) */
  siteUrl: "https://mobina.wedding.imanamini.ir",

  groom: "Iman",
  bride: "Mobina",

  cover: {
    prompt: "برای باز کردن دعوت‌نامه، لمس کنید",
  },

  hero: {
    date: "1405/09/26",
    heading: "You are invited to the wedding of",
    photo: "/photos/hero.webp",
  },

  message: "در شبی که عشق رنگ خاطره می‌گیرد، منتظر دیدارتان هستیم",

  date: {
    weekday: "پنج‌شنبه",
    day: "۲۶",
    month: "آذر",
    year: "۱۴۰۵",
    time: "ساعت ۷ شب",
    timeNote: "از ساعت ۷ شب تا پاسی از شب",
  },

  /** Exact event time for the countdown and calendar (17 Dec 2026, 7 PM Tehran time) */
  event: {
    start: "2026-12-17T19:00:00+03:30",
    end: "2026-12-18T01:00:00+03:30",
    namesFa: "ایمان و مبینا",
  },

  venue: {
    name: "باغ عمارت ملک",
    address: "تهران، شهر قدس، بلوار امام‌زاده، پلاک ۳۷",
  },

  /** Navigation links. Leave a link empty ("") to hide its button. */
  navigation: {
    google: "https://maps.app.goo.gl/JSGC4kW5GG9kaLub8",
    neshan: "https://nshn.ir/29_bvh1i_xxdaJ",
    balad: "https://balad.ir/p/PDiFl8CKFTC6fL",
    waze: "https://ul.waze.com/ul?place=ChIJtXWjrGTxjT8RM_Z1ff5JSbI&ll=35.69957440%2C51.13193820&navigate=yes&utm_campaign=live_map&utm_source=waze_website&utm_medium=lm_share_location",
  },

  galleryTitle: "Photo Gallery",
  gallery: [
    "/photos/gallery-1.webp",
    "/photos/gallery-2.webp",
    "/photos/gallery-3.webp",
    "/photos/gallery-4.webp",
    "/photos/gallery-5.webp",
    "/photos/gallery-6.webp",
  ],

  /**
   * Background music: put the mp3 file in public/ as music.mp3.
   * It plays automatically when the card opens. Without the file, the music button stays hidden.
   */
  music: "/music.mp3",

  /** Auto-scroll after the card opens (speed in pixels per second; 0 = off) */
  autoScrollSpeed: 50,
};

export type Invitation = typeof invitation;
