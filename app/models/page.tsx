import type { Metadata } from "next";
import { getModelGroups } from "@/lib/content";
import { PAGE_META } from "@/lib/site-config";
import { V2ModelsView } from "@/components/v2/V2SubpageViews";

export const metadata: Metadata = {
  title: PAGE_META.models.title.zh,
  description: PAGE_META.models.description.zh,
  alternates: { canonical: "/models" },
};

export default function ModelsPage() {
  const groups = getModelGroups();

  return (
    <V2ModelsView groups={groups} english={{ groups: getModelGroups("en") }} />
  );
}
