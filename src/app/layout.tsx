import type { Metadata, Viewport } from "next";
import { getLocale } from "next-intl/server";
import "./globals.scss";
import { archivo, caslonDisplay, caslonText } from "./fonts";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sand Creative, Audiovisual & Creative Studio in Lagos",
    template: "%s · Sand Creative",
  },
  description:
    "Sand Creative Limited is a Lagos audiovisual and creative studio: LED screen installations, permanent sound systems, event sound, photography, podcast production and studio design.",
  keywords: [
    "audiovisual Lagos",
    "LED screen installation Nigeria",
    "sound installation Lagos",
    "event sound production",
    "podcast studio design",
    "event photography Lagos",
  ],
  openGraph: {
    type: "website",
    siteName: "Sand Creative",
    title: "Sand Creative, Audiovisual & Creative Studio",
    description: "We bring your vision to life. Audiovisual and creative solutions from Lagos.",
    url: siteUrl,
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f2ea" },
    { media: "(prefers-color-scheme: dark)", color: "#16140f" },
  ],
  colorScheme: "light dark",
};

const themeScript = `(function(){try{var t=localStorage.getItem('sand-theme');var d=window.matchMedia('(prefers-color-scheme:dark)').matches;if(t==='dark'||(t===null&&d)){document.documentElement.setAttribute('data-theme','dark')}else if(t==='light'){document.documentElement.setAttribute('data-theme','light')}}catch(e){}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${caslonDisplay.variable} ${caslonText.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
