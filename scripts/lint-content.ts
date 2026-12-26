import fs from "node:fs";
import path from "node:path";
import { CURATED_SUBTABS } from "../lib/site-config";
import { parsePublication } from "../lib/publication";

const CONTENT_ROOT = path.join(process.cwd(), "content");
const VALID_SUBTABS = new Set<string>(CURATED_SUBTABS.map((tab) => tab.id).filter((id) => id !== "all"));
const VALID_TONES = new Set(["sage", "ink", "mint", "slate", "sand"]);

const errors: string[] = [];
const warnings: string[] = [];
const seenSlugs = new Set();

function checkFile(section: string, filePath: string, locale: string) {
  const slug = path.basename(filePath, ".md");
  const rel = path.relative(process.cwd(), filePath);

  if (seenSlugs.has(`${locale}/${section}/${slug}`)) {
    errors.push(`${rel}: duplicate slug "${slug}"`);
  }
  seenSlugs.add(`${locale}/${section}/${slug}`);

  const raw = fs.readFileSync(filePath, "utf8");
  let publication;
  try {
    publication = parsePublication(raw);
  } catch (error) {
    errors.push(`${rel}: ${error instanceof Error ? error.message : "Invalid article"}`);
    return;
  }
  const { data, content } = publication;

  // Required frontmatter
  for (const field of ["title", "description", "published"]) {
    if (!data[field] || String(data[field]).trim().length === 0) {
      errors.push(`${rel}: missing required frontmatter "${field}"`);
    }
  }

  if (data.published && !/^\d{4}-\d{2}-\d{2}$/.test(String(data.published))) {
    errors.push(`${rel}: "published" must be YYYY-MM-DD (got "${data.published}")`);
  }

  const descLen = String(data.description || "").trim().length;
  if (descLen < 20) {
    warnings.push(`${rel}: description too short (${descLen} chars, recommend 40-140 for SEO/GEO)`);
  } else if (descLen > 170) {
    warnings.push(`${rel}: description quite long (${descLen} chars, recommend <= 160 for SEO)`);
  }

  if (data.tone && !VALID_TONES.has(String(data.tone))) {
    errors.push(`${rel}: invalid tone "${data.tone}"`);
  }

  if (section === "curated") {
    if (!data.subtab || !VALID_SUBTABS.has(String(data.subtab))) {
      errors.push(`${rel}: curated article must specify valid subtab (${[...VALID_SUBTABS].join("|")})`);
    }
  }

  // Heading hierarchy check (ignore fenced code blocks)
  const lines = content.split("\n");
  let inCodeFence = false;
  let lastLevel = 1;
  let h2Count = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (line.startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;
    const m = line.match(/^(#{1,6})\s+(.+)/);
    if (!m) continue;
    const level = m[1].length;
    if (level === 1) {
      errors.push(`${rel}:${i + 1}: do not use H1 (#) inside body; H1 is rendered from frontmatter title`);
    }
    if (level === 2) h2Count += 1;
    if (level > lastLevel + 1) {
      warnings.push(`${rel}:${i + 1}: skipped heading level from H${lastLevel} to H${level}`);
    }
    lastLevel = level;
  }

  if (h2Count === 0) {
    warnings.push(`${rel}: no H2 (##) headings found — adding structured sections improves TOC and AI indexing`);
  }
}

for (const locale of ["zh", "en"]) {
  for (const section of ["blog", "curated"]) {
    const dir = path.join(CONTENT_ROOT, locale === "en" ? "en" : "", section);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
      checkFile(section, path.join(dir, file), locale);
    }
  }
}

console.log(`Checked ${seenSlugs.size} Markdown articles.`);
if (warnings.length) {
  console.log("\nWarnings:");
  for (const w of warnings) console.log(`  - ${w}`);
}
if (errors.length) {
  console.error("\nErrors:");
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log("✓ Content lint passed with 0 errors.");
