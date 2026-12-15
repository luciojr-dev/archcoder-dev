import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DEFAULT_LOCALE, getDictionary } from "@/i18n";
import "./globals.css";

const defaultDict = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultDict.meta.siteTitle,
  description: defaultDict.meta.siteDescription,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang={DEFAULT_LOCALE}>
      <body>{children}</body>
    </html>
  );
}
