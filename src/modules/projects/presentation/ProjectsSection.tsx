import { DocumentSection } from "@/shared/ui/DocumentSection";
import { listFeaturedProjects, listOtherProjects } from "../project-queries";
import { ProjectArticle } from "./ProjectArticle";

export function ProjectsSection() {
  return (
    <DocumentSection
      id="projetos"
      title="Projetos em destaque"
      introduction="Cinco projetos de cloud, backend e segurança."
    >
      {listFeaturedProjects().map((project) => (
        <ProjectArticle key={project.slug} project={project} />
      ))}
      <h2 className="mt-16 text-3xl font-light">Outros projetos</h2>
      <div className="mt-8">
        {listOtherProjects().map((project) => (
          <ProjectArticle key={project.slug} project={project} />
        ))}
      </div>
    </DocumentSection>
  );
}
