import type { Metadata, Viewport } from "next";
import { Amiri, Cairo, Cinzel, Inter } from "next/font/google";
import { GameProvider } from "@/components/game-provider";
import { LanguageProvider } from "@/components/language-provider";
import { EventToasts } from "@/components/event-toasts";
import { Embers } from "@/components/embers";
import { Celebration } from "@/components/celebration";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["500", "700", "900"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

/** Arabic display face — a manuscript serif, the Cinzel of Arabic. */
const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

/** Arabic UI face. */
const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic"],
});

export const metadata: Metadata = {
  title: "You Can — turn your life into a hero's journey | تقدر",
  description:
    "You Can. Set a real goal, and the app breaks it into the five stages of the hero's journey, pays you XP and badges for showing up, and turns every stumble into a wisdom lesson. Bring friends into a Fellowship and fight for Hero of the Week. — متوفر بالعربية.",
};

export const viewport: Viewport = {
  themeColor: "#07040f",
};

/**
 * Applies the stored language to <html> before first paint, so the page never
 * renders left-to-right for a reader who chose Arabic.
 */
const LANG_BOOTSTRAP = `(function(){try{var l=localStorage.getItem("lq:lang");
if(l!=="ar"&&l!=="en"){l=(navigator.language||"").toLowerCase().indexOf("ar")===0?"ar":"en";}
var d=document.documentElement;d.lang=l;d.dir=l==="ar"?"rtl":"ltr";}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_BOOTSTRAP }} />
      </head>
      <body
        className={`${cinzel.variable} ${inter.variable} ${amiri.variable} ${cairo.variable} antialiased`}
      >
        <LanguageProvider>
          <GameProvider>
            <Embers />
            <div className="relative z-10">{children}</div>
            <EventToasts />
            <Celebration />
          </GameProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
