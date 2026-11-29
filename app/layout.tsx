import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn/wght.css";
import "@fontsource-variable/markazi-text/wght.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/eb-garamond/400.css";
import "@fontsource/ms-madi/400.css";
import "./globals.css";
import { invitation } from "@/lib/invitation";
import { AutoUpdate } from "@/components/AutoUpdate";

const title = `${invitation.groom} & ${invitation.bride}`;
const description = `We invite you to the wedding of ${invitation.groom} & ${invitation.bride}`;

export const metadata: Metadata = {
  metadataBase: new URL(invitation.siteUrl),
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    url: "/",
    siteName: "Wedding Invitation",
    images: [{ url: "/og.jpg?v=2", width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.jpg?v=2"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3e6da",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <AutoUpdate />
        <link rel="preload" as="image" href="/envelope.webp" type="image/webp" />
        <link rel="preload" as="image" href="/decor/envelope-seal.webp" type="image/webp" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
