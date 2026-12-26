import type { Metadata } from "next";
import { listArticles } from "@/lib/content";
import { PAGE_META } from "@/lib/site-config";
import { V2BlogView } from "@/components/v2/V2BlogView";

export const metadata: Metadata = {
  title: PAGE_META.blog.title.zh,
  description: PAGE_META.blog.description.zh,
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const allArticles = listArticles("blog");

  return (
    <V2BlogView allArticles={allArticles} english={{ allArticles: listArticles("blog", "en") }} />
  );
}
