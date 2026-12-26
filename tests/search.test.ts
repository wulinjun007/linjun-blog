import assert from "node:assert/strict";
import test from "node:test";
import { buildIndex, matchSearch } from "../lib/search";
import { publicSearchEntries } from "../lib/search-index";

test("browser search preserves ordering and matches public metadata", () => {
  const entries = publicSearchEntries();
  const index = buildIndex(entries);
  for (const query of ["", "  ", "seO", "AI", " Context ", "架构", "产品", "模型", "no-hit-0000"]) {
    const q = query.trim().toLowerCase();
    const expected = (q ? entries.filter((item) =>
      [item.title, item.sub, item.badge, item.keywords].join(" ").toLowerCase().includes(q),
    ) : entries.slice(0, 8)).map(({ title, sub, badge, href }) => ({ title, sub, badge, href }));
    assert.deepEqual(matchSearch(index, query), expected);
  }
});
