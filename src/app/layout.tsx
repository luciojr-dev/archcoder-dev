import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { DEFAULT_LOCALE, getDictionary } from "@/i18n";
import { DEFAULT_THEME, STORAGE_KEY } from "@/lib/storage";
import "./globals.css";

const SITE_URL = "https://archcoder-dev.vercel.app";
const defaultDict = getDictionary(DEFAULT_LOCALE);

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: defaultDict.meta.siteTitle,
  description: defaultDict.meta.siteDescription,
  openGraph: {
    title: defaultDict.meta.siteTitle,
    description: defaultDict.meta.siteDescription,
    url: SITE_URL,
    siteName: "archcoder.dev",
    type: "website",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: defaultDict.meta.siteTitle,
    description: defaultDict.meta.siteDescription,
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var d=document.documentElement;var params=new URLSearchParams(window.location.search);var urlLang=params.get("lang");var raw=window.localStorage.getItem(${JSON.stringify(STORAGE_KEY)});if(raw){var data=JSON.parse(raw);if(data&&typeof data==="object"){var t=data.theme;if(t==="system"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}if(t==="dark"||t==="light"){d.dataset.theme=t;}if(data.locale==="pt"||data.locale==="en"){d.lang=data.locale;}}}if(urlLang==="pt"||urlLang==="en"){d.lang=urlLang;}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      data-theme={DEFAULT_THEME}
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
