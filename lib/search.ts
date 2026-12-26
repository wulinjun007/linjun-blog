// Shared by the browser and the backwards-compatible search API.
export interface SearchHit {
  title: string;
  sub: string;
  badge: string;
  href: string;
}

export type SearchEntry = SearchHit & { keywords: string };

export function buildIndex(entries: SearchEntry[]) {
  return entries.map(({ keywords, ...hit }) => ({
    hit,
    text: `${hit.title} ${hit.sub} ${hit.badge} ${keywords}`.toLowerCase(),
  }));
}

export type SearchIndex = ReturnType<typeof buildIndex>;

export function matchSearch(index: SearchIndex, input: string): SearchHit[] {
  const q = input.trim().toLowerCase();
  const results: SearchHit[] = [];
  for (const { text, hit } of index) {
    if (!q || text.includes(q)) results.push(hit);
    if (!q && results.length === 8) break;
  }
  return results;
}
