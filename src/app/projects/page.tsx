import ProjectList from "@/components/sections/ProjectList";
import { projects } from "@/data/projects";

export default function ProjectsPage() {
  const summaries = projects.map((project) => ({
    id: project.id, slug: project.slug, title: project.title,
    description: project.description, tech: project.tech,
    category: project.category, image: project.image, status: project.status,
    year: project.year, achievements: project.achievements,
    github: project.github, demo: project.demo,
  }));
  return <ProjectList projects={summaries} />;
}
