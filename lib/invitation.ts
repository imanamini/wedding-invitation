/**
 * همه‌ی محتوای کارت دعوت اینجاست.
 * برای تغییر متن‌ها، عکس‌ها یا لینک‌های مسیریابی فقط همین فایل را ویرایش کنید.
 */

export const invitation = {
  /** آدرس نهایی سایت (برای پیش‌نمایش لینک در تلگرام، واتس‌اپ و ...) */
  siteUrl: "https://mobina.wedding.imanamini.ir",

  groom: "Iman",
  bride: "Mobina",

  cover: {
    prompt: "برای باز کردن دعوت‌نامه، لمس کنید",
  },

  hero: {
    date: "1405/09/26",
    heading: "You are invited to the wedding of",
    photo: "/photos/hero.jpg",
  },

  message: "در شبی که عشق رنگ خاطره می‌گیرد، منتظر دیدارتان هستیم",

  date: {
    weekday: "پنج‌شنبه",
    day: "۲۶",
    month: "آذر",
    year: "۱۴۰۵",
    time: "ساعت ۶ عصر",
    timeNote: "از ساعت ۶ عصر تا پاسی از شب",
  },

  /** زمان دقیق مراسم برای شمارش معکوس و تقویم (۲۶ آذر ۱۴۰۵، ساعت ۱۸ به وقت تهران) */
  event: {
    start: "2026-12-17T18:00:00+03:30",
    end: "2026-12-18T00:00:00+03:30",
    namesFa: "ایمان و مبینا",
  },

  venue: {
    name: "باغ عمارت ملک",
    address: "تهران، شهر قدس، بلوار امام‌زاده، پلاک ۳۷",
  },

  /** لینک‌های مسیریابی. اگر لینکی را خالی ("") بگذارید، دکمه‌ی آن نمایش داده نمی‌شود. */
  navigation: {
    google: "https://maps.app.goo.gl/JSGC4kW5GG9kaLub8",
    neshan: "https://nshn.ir/29_bvh1i_xxdaJ",
    balad: "https://balad.ir/p/PDiFl8CKFTC6fL",
    waze: "https://ul.waze.com/ul?place=ChIJtXWjrGTxjT8RM_Z1ff5JSbI&ll=35.69957440%2C51.13193820&navigate=yes&utm_campaign=live_map&utm_source=waze_website&utm_medium=lm_share_location",
  },

  galleryTitle: "Photo Gallery",
  gallery: [
    "/photos/gallery-1.jpg",
    "/photos/gallery-2.jpg",
    "/photos/gallery-3.jpg",
    "/photos/gallery-4.jpg",
    "/photos/gallery-5.jpg",
    "/photos/gallery-6.jpg",
  ],

  /**
   * موسیقی پس‌زمینه: فایل mp3 را با نام music.mp3 در پوشه‌ی public بگذارید.
   * با باز شدن کارت خودکار پخش می‌شود. تا وقتی فایل نباشد، دکمه‌ی موسیقی دیده نمی‌شود.
   */
  music: "/music.mp3",

  /** اسکرول خودکار بعد از باز شدن کارت (سرعت: پیکسل بر ثانیه؛ ۰ = خاموش) */
  autoScrollSpeed: 50,
};

export type Invitation = typeof invitation;
