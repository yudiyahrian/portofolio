import type { Metadata } from "next";
import ProjectList from "@/components/sections/ProjectList";
import { projects } from "@/data/projects";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Projects",
  description: `Web and mobile apps by ${siteConfig.name}, built with Flutter, Next.js, Laravel, and Firebase. Some of them run right here in your browser.`,
};

export default function ProjectsPage() {
  const summaries = projects.map((project) => ({
    id: project.id, slug: project.slug, title: project.title,
    description: project.description, tech: project.tech,
    category: project.category, image: project.image, status: project.status,
    year: project.year, achievements: project.achievements,
    github: project.github, demo: project.demo, demoLabel: project.demoLabel,
  }));
  return <ProjectList projects={summaries} />;
}
