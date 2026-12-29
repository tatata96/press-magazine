import type {Metadata, Viewport} from "next";
import localFont from "next/font/local";
import "../globals.scss";
import "../typography.scss";

// The reader stands alone: its own document, without the site's header, footer or languages.
const pressed = localFont({src: "../style/fonts/Pressed.woff2", variable: "--font-pressed"});
const critMono = localFont({
  src: "../style/fonts/CritMono-Light.woff2",
  weight: "300",
  variable: "--font-crit-mono",
});

export const metadata: Metadata = {
  title: "Press — Reader",
  robots: {index: false, follow: false, nocache: true},
};

export const viewport: Viewport = {themeColor: "#efeeec", viewportFit: "cover"};

export default function ReaderLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${pressed.variable} ${critMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
