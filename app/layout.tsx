import { getWorkMenus } from "@/lib/content";
import type { Metadata } from "next";
import { publicFile, SITE_CONFIG, SITE_COPY } from "@/lib/site-config";
import { SiteShell } from "@/components/SiteShell";
import "@fontsource-variable/roboto";
import "./globals.css";
import "@/components/v2/v2.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: SITE_COPY.zh.metaTitle,
    template: `%s · ${SITE_CONFIG.name}`,
  },
  description: SITE_COPY.zh.description,
  // Icons are emitted as written, so they need publicFile() to carry basePath.
  // The RSS alternate does not: Next.js resolves alternates against metadataBase
  // and prepends basePath itself, so publicFile() there would duplicate it.
  icons: {
    icon: publicFile("/avatar.webp"),
  },
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: SITE_COPY.zh.metaTitle,
    description: SITE_COPY.zh.tagline,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-scheme="v2" data-v2-theme="dark" suppressHydrationWarning>
      <body>
        <SiteShell menus={getWorkMenus()}>{children}</SiteShell>
      </body>
    </html>
  );
}
