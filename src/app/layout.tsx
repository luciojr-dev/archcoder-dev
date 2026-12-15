import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DEFAULT_LOCALE, getDictionary } from "@/i18n";
import { DEFAULT_THEME, STORAGE_KEY } from "@/lib/storage";
import "./globals.css";

const defaultDict = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultDict.meta.siteTitle,
  description: defaultDict.meta.siteDescription,
};

const THEME_INIT_SCRIPT = `(function(){try{var raw=window.localStorage.getItem(${JSON.stringify(STORAGE_KEY)});if(!raw)return;var data=JSON.parse(raw);if(data&&typeof data==="object"){if(data.theme==="dark"||data.theme==="light"){document.documentElement.dataset.theme=data.theme;}if(data.locale==="pt"||data.locale==="en"){document.documentElement.lang=data.locale;}}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
