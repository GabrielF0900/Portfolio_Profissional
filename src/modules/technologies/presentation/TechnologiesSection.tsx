import { countProjectsUsingTechnology } from "@/modules/projects";
import { DocumentSection } from "@/shared/ui/DocumentSection";
import type { Technology } from "../domain/technology";
import { skillsData } from "../infrastructure/skills-data";
import { technologyAreasData } from "../infrastructure/technologies-data";

function describeUsage({ projectMatcher }: Technology): string | null {
  const total = projectMatcher ? countProjectsUsingTechnology(projectMatcher) : 0;
  if (total === 0) return null;
  return total === 1 ? "1 projeto" : `${total} projetos`;
}

export function TechnologiesSection() {
  return (
    <DocumentSection
      id="tecnologias"
      title="Tecnologias e Skills"
      introduction="Ferramentas e tecnologias que utilizo para criar soluções robustas, escaláveis e seguras."
    >
      {technologyAreasData.map((area) => (
        <section key={area.id} className="border-t border-mist/20 py-8 md:grid md:grid-cols-[14rem_1fr] md:gap-10">
          <h3 className="mb-4 text-xl font-semibold">{area.name}</h3>
          <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {area.technologies.map((technology) => (
              <li key={technology.name}>
                <span className="font-semibold">{technology.name}</span>
                <p className="text-sm text-haze">
                  {[technology.role, describeUsage(technology)].filter(Boolean).join(", ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section id="skills" className="scroll-mt-24 border-t border-mist/20 py-8">
        <h3 className="text-3xl font-light">Meu modo de operar</h3>
        <p className="mt-4 max-w-prose text-haze">
          Acredito que tecnologia transforma quando pessoas trabalham bem juntas. Por isso,
          minhas habilidades interpessoais potencializam cada linha de código, cada decisão
          técnica e cada entrega.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {skillsData.map((skill) => (
            <li key={skill} className="font-semibold">
              {skill}
            </li>
          ))}
        </ul>
      </section>
    </DocumentSection>
  );
}
