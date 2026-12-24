import type { MouseEvent } from "react";
import { EmphasizedText } from "@/shared/ui/EmphasizedText";
import { HighlightedList } from "@/shared/ui/HighlightedList";
import { PillButton } from "@/shared/ui/PillButton";
import { PillLink } from "@/shared/ui/PillLink";
import { StopPanel } from "@/shared/ui/StopPanel";
import { TagList } from "@/shared/ui/TagList";
import type { Experience } from "../domain/experience";
import type { ExperienceStop } from "../domain/experience-stop";
import { experienceStopsData } from "../infrastructure/experience-stops-data";
import { experiencesData } from "../infrastructure/experiences-data";
import { recommendationLetterData } from "../infrastructure/recommendation-letter-data";

interface ExperienceStopPanelsProps {
  /** Parada com o texto na tela, ou null enquanto a câmera voa. */
  visibleStop: ExperienceStop | null;
  onOpenDetail: (id: string, event: MouseEvent<HTMLElement>) => void;
  onReturnToPlanet: () => void;
  onReadNextSection: () => void;
}

const [neukoxExperience, rumoExperience] = experiencesData;
/** No celular, a cena fica com o espaço do texto complementar. */
const complementClassName = "narrow:hidden short:hidden";

function RoleAndPeriod({ role, periodLabel }: Experience) {
  return (
    <div>
      <p className="text-[clamp(18px,1.6vw,24px)] text-white narrow:text-[17px]">{role}</p>
      <p className="mt-1 text-[15px] text-apricot">{periodLabel}</p>
    </div>
  );
}

/** Textos das cinco paradas da seção Experiência. */
export function ExperienceStopPanels(props: ExperienceStopPanelsProps) {
  const { visibleStop, onOpenDetail, onReturnToPlanet, onReadNextSection } = props;
  const { overview, neukox, deployment, leadership, rumo } = experienceStopsData;

  return (
    <>
      <StopPanel isVisible={visibleStop === "overview"} title={overview.title}>
        <p>{overview.description}</p>
      </StopPanel>
      <StopPanel isVisible={visibleStop === "neukox"} title={neukox.title} size="dense">
        <RoleAndPeriod {...neukoxExperience} />
        <p>{neukox.description}</p>
        <p className={complementClassName}>{neukox.complement}</p>
        <p className="text-[15px] text-apricot">{neukox.hint}</p>
        {neukoxExperience.websiteUrl && (
          <PillLink
            href={neukoxExperience.websiteUrl}
            destination="organizacao_neukox"
            variant="secondary"
          >
            Visitar organização
          </PillLink>
        )}
      </StopPanel>
      <StopPanel isVisible={visibleStop === "deployment"} title={deployment.title} size="dense">
        <p>{deployment.description}</p>
        <p className={complementClassName}>
          <EmphasizedText text={deployment.complement} terms={deployment.highlightedTerms} />
        </p>
        <TagList label="Tecnologias usadas" items={neukoxExperience.technologies} />
      </StopPanel>
      <StopPanel isVisible={visibleStop === "leadership"} title={leadership.title} size="dense">
        <HighlightedList items={neukoxExperience.responsibilities} />
        <p>{leadership.result}</p>
      </StopPanel>
      <StopPanel isVisible={visibleStop === "rumo"} title={rumo.title} size="dense">
        <RoleAndPeriod {...rumoExperience} />
        <p>{rumo.description}</p>
        <p className={complementClassName}>{rumo.complement}</p>
        <p className={`text-[15px] text-apricot ${complementClassName}`}>{rumo.hint}</p>
        <div className="flex flex-wrap items-center gap-3.5">
          <PillButton onClick={(event) => onOpenDetail(recommendationLetterData.id, event)}>
            Ler a carta
          </PillButton>
          <PillButton variant="secondary" className="narrow:hidden" onClick={onReturnToPlanet}>
            Voltar ao planeta
          </PillButton>
          <p className="basis-full text-[15px] narrow:flex-1 narrow:basis-0">
            A seguir: Certificações, por enquanto{" "}
            <button type="button" className="text-link" onClick={onReadNextSection}>
              em texto
            </button>
            .
          </p>
        </div>
      </StopPanel>
    </>
  );
}
