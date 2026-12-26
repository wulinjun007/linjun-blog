import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { PAGE_META } from "@/lib/site-config";
import { V2ProjectsView } from "@/components/v2/V2SubpageViews";

export const metadata: Metadata = {
  title: PAGE_META.projects.title.zh,
  description: PAGE_META.projects.description.zh,
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  const projects = getProjects();

  return (
    <V2ProjectsView projects={projects} english={{ projects: getProjects("en") }} />
  );
}
