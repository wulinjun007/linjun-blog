import { listArticles, getProjects, getModelGroups } from "@/lib/content";
import { serializeJsonLd } from "@/lib/publication";
import { SITE_CONFIG, SITE_COPY } from "@/lib/site-config";
import { V2HomeView } from "@/components/v2/V2HomeView";

export default function HomePage() {
  const allArticles = listArticles();
  const allProjects = getProjects();
  const modelGroups = getModelGroups();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/`,
    description: SITE_COPY.zh.description,
    inLanguage: "zh-CN",
    author: {
      "@type": "Person",
      name: SITE_CONFIG.author,
      description: SITE_COPY.zh.tagline,
      url: `${SITE_CONFIG.url}/about`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <V2HomeView
        articles={allArticles}
        projects={allProjects}
        modelGroups={modelGroups}
        english={{
          articles: listArticles(undefined, "en"),
          projects: getProjects("en"),
          modelGroups: getModelGroups("en"),
        }}
      />
    </>
  );
}
