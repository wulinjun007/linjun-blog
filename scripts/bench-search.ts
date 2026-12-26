import { performance } from "node:perf_hooks";
import { matchSearch } from "../lib/search";

// Set the mode before the server module selects its production cache.
Object.assign(process.env, { NODE_ENV: "production" });
const { getSearchIndex } = await import("../lib/search-index");

const queries = [
  "", "seo", "AI", "context", "架构", "产品", " Agent ", "vibe", "REACT", "模型", "next.js", "无此结果-Z0",
];

let checksum = 0;
function batch(iterations: number) {
  const start = performance.now();
  let count = 0;
  for (let i = 0; i < iterations; i++) {
    count += matchSearch(getSearchIndex(), queries[i % queries.length]).length;
  }
  checksum += count;
  return (performance.now() - start) * 1000 / iterations;
}

const cold = batch(1);
batch(240);
const samples = Array.from({ length: 11 }, () => batch(1200)).sort((a, b) => a - b);
console.log({
  scope: "search only, excluding HTTP and DOM",
  entries: getSearchIndex().length,
  firstQueryIncludingIndexMs: cold / 1000,
  medianWarmMicrosecondsPerQuery: samples[5],
  checksum,
});
