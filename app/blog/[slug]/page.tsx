import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticleBySlug, getArticleMeta, listArticles } from "@/lib/content";
import { serializeJsonLd } from "@/lib/publication";
import { SITE_CONFIG } from "@/lib/site-config";
import { ArticleReaderView } from "@/components/ArticleReaderView";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return listArticles("blog").map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleMeta("blog", slug);
  if (!article) return { title: "文章未找到" };
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: article.href },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      publishedTime: article.published,
      authors: [SITE_CONFIG.author],
    },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = getArticleBySlug("blog", slug);
  if (!article) notFound();

  const translated = getArticleBySlug("blog", slug, "en");
  const siblings = listArticles("blog");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    datePublished: article.published,
    inLanguage: "zh-CN",
    url: `${SITE_CONFIG.url}${article.href}`,
    author: { "@type": "Person", name: SITE_CONFIG.author },
    publisher: { "@type": "Organization", name: SITE_CONFIG.name },
    isAccessibleForFree: !article.isTruncatedForPaywall,
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <ArticleReaderView
        article={article}
        english={translated ? {
          article: translated,
          siblings: listArticles("blog", "en").map(({ title, href, slug }) => ({ title, href, slug })),
        } : undefined}
        siblings={siblings.map(({ title, href, slug }) => ({ title, href, slug }))}
      />
    </main>
  );
}
