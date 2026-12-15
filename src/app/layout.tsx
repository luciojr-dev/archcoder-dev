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

const THEME_INIT_SCRIPT = `(function(){try{var d=document.documentElement;var raw=window.localStorage.getItem(${JSON.stringify(STORAGE_KEY)});if(!raw)return;var data=JSON.parse(raw);if(!data||typeof data!=="object")return;var t=data.theme;if(t==="system"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}if(t==="dark"||t==="light"){d.dataset.theme=t;}if(data.locale==="pt"||data.locale==="en"){d.lang=data.locale;}}catch(e){}})();`;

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
