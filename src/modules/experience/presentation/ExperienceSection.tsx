import { listOrganizationProjects } from "@/modules/projects";
import { DocumentSection } from "@/shared/ui/DocumentSection";
import { ExternalLink } from "@/shared/ui/ExternalLink";
import { TagList } from "@/shared/ui/TagList";
import type { Experience } from "../domain/experience";
import { LetterDownloadLink } from "./LetterDetailSheet";
import { experiencesData } from "../infrastructure/experiences-data";

function LabeledList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;

  return (
    <div>
      <h4 className="font-semibold">{title}</h4>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-haze marker:text-amber">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function ExperienceArticle({ experience }: { experience: Experience }) {
  const projects = experience.projectTeamName
    ? listOrganizationProjects(experience.projectTeamName)
    : [];

  return (
    <article className="border-t border-mist/20 py-10">
      <h3 className="text-3xl font-light">{experience.organization}</h3>
      <p className="mt-2 text-lg">{experience.role}</p>
      <p className="text-apricot">{experience.periodLabel}</p>
      <div className="mt-5 max-w-prose space-y-3 text-haze">
        {experience.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <LabeledList title="Responsabilidades" items={experience.responsibilities} />
        <LabeledList title="Conquistas" items={experience.achievements} />
        <LabeledList
          title="Projetos"
          items={projects.map(({ shortTitle, periodLabel }) => `${shortTitle}, ${periodLabel}`)}
        />
      </div>
      <TagList label="Tecnologias usadas" items={experience.technologies} className="mt-8" />
      {experience.websiteUrl && (
        <p className="mt-6">
          <ExternalLink href={experience.websiteUrl} destination="organizacao_neukox">
            Visitar organização
          </ExternalLink>
        </p>
      )}
      {experience.hasRecommendationLetter && (
        <div className="mt-6">
          <LetterDownloadLink />
        </div>
      )}
    </article>
  );
}

export function ExperienceSection() {
  return (
    <DocumentSection
      id="experiencia"
      title="Experiência profissional"
      introduction="Minha trajetória profissional e contribuições em organizações de destaque."
    >
      {experiencesData.map((experience) => (
        <ExperienceArticle key={experience.organization} experience={experience} />
      ))}
    </DocumentSection>
  );
}
