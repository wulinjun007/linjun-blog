import { parse } from "yaml";

// Accept YAML data only. The same boundary runs during lint and rendering.
export function parsePublication(raw: string) {
  const source = raw.replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
  const match = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(source);
  if (!match) throw new Error("Expected YAML frontmatter between --- lines");

  const data = parse(match[1], { maxAliasCount: 0, schema: "core" });
  if (data?.access !== "free" && data?.access !== "pro") {
    throw new Error("Set access to free or pro");
  }

  const content = source.slice(match[0].length);
  // A literal example inside inline code is not a publication boundary.
  const parts = content.split(/^[ \t]*<!--[ \t]*pro-only[ \t]*-->[ \t]*$/im);
  const restricted = data.access === "pro";
  if (parts.length !== (restricted ? 2 : 1)) {
    throw new Error("Pro articles require exactly one standalone <!-- pro-only --> line. Free articles require none.");
  }
  // Only the preview may reach the public catalog, irrespective of the UI flag.
  return { data: data as Record<string, unknown>, content: parts[0], restricted };
}

export function serializeJsonLd(data: object) {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}
