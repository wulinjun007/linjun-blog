import type { Metadata } from "next";
import { PAGE_META, SITE_CONFIG } from "@/lib/site-config";
import { AboutPageClient } from "@/components/v2/V2SubpageViews";

export const metadata: Metadata = {
  title: PAGE_META.about.title.zh,
  description: PAGE_META.about.description.zh,
  alternates: { canonical: "/about" },
  openGraph: {
    type: "profile",
    locale: "zh_CN",
    url: `${SITE_CONFIG.url}/about`,
    siteName: SITE_CONFIG.name,
    title: PAGE_META.about.title.zh,
    description: PAGE_META.about.description.zh,
  },
};

export default function AboutPage() {
  return <AboutPageClient />;
}
