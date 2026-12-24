import Image from "next/image";
import { ExternalLink } from "@/shared/ui/ExternalLink";
import { TagList } from "@/shared/ui/TagList";
import type { Project } from "../domain/project";

interface ProjectArticleProps {
  project: Project;
}

export function ProjectArticle({ project }: ProjectArticleProps) {
  const { title, tagline, periodLabel, summary, keyPoints, mainTechnologies, image, links } =
    project;

  return (
    <article className="grid gap-6 border-t border-mist/20 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10">
      <Image
        src={image.src}
        alt={image.alt}
        width={900}
        height={506}
        sizes="(min-width: 768px) 420px, 100vw"
        className="aspect-video w-full rounded-xl bg-panel object-cover object-top"
      />
      <div>
        <h3 className="text-2xl font-light text-balance">{title}</h3>
        <p className="mt-2 text-lg">{tagline}</p>
        <p className="text-apricot">{periodLabel}</p>
        <p className="mt-4 max-w-prose text-haze">{summary}</p>
        {keyPoints.length > 0 && (
          <ul className="mt-4 max-w-prose list-disc space-y-1 pl-5 text-haze marker:text-amber">
            {keyPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        )}
        <TagList label="Tecnologias usadas" items={mainTechnologies} className="mt-5" />
        <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
          <ExternalLink href={links.github} destination="github_projeto">
            Ver no GitHub
          </ExternalLink>
          {links.video && (
            <ExternalLink href={links.video} destination="video_projeto">
              Assistir ao vídeo
            </ExternalLink>
          )}
          {links.presentation && (
            <a className="text-link" href={links.presentation} download>
              Baixar a apresentação
            </a>
          )}
        </p>
      </div>
    </article>
  );
}
