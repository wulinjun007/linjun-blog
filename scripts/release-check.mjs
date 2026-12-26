import { execSync } from "node:child_process";

const steps = [
  ["1/4 Content Lint (Markdown & SEO/GEO checks)", "npm run lint:content"],
  ["2/4 TypeScript Typecheck", "npm run typecheck"],
  ["3/4 Regression tests", "npm test"],
  ["4/4 Next.js Production Build", "npm run build"],
];

for (const [label, cmd] of steps) {
  console.log(`\n▶ ${label}...`);
  execSync(cmd, { stdio: "inherit" });
}

console.log("\n✓ All release checks passed.");
