import type { Metadata } from "next";
import { listArticles } from "@/lib/content";
import { PAGE_META } from "@/lib/site-config";
import { V2CuratedView } from "@/components/v2/V2SubpageViews";

export const metadata: Metadata = {
  title: PAGE_META.curated.title.zh,
  description: PAGE_META.curated.description.zh,
  alternates: { canonical: "/curated" },
};

export default function CuratedPage() {
  const articles = listArticles("curated");

  return (
    <V2CuratedView articles={articles} english={{ articles: listArticles("curated", "en") }} />
  );
}
