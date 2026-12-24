"use client";

import { PillButton } from "@/shared/ui/PillButton";
import { StopPanel } from "@/shared/ui/StopPanel";
import type { TechnologyStop } from "../domain/technology-stop";
import { skillsData } from "../infrastructure/skills-data";
import { technologyAreasData } from "../infrastructure/technologies-data";
import {
  areaStopsData,
  skillsStopData,
  technologiesOverviewData,
} from "../infrastructure/technology-stops-data";

interface TechnologyStopPanelsProps {
  /** Parada com o texto na tela, ou null enquanto a câmera voa. */
  visibleStop: TechnologyStop | null;
  onReturnToPlanet: () => void;
  onReadNextSection: () => void;
}

interface SpokenListProps {
  label: string;
  items: readonly { id: string; name: string }[];
}

/** A cena já mostra os nomes. Aqui eles existem para os leitores de tela. */
function SpokenList({ label, items }: SpokenListProps) {
  return (
    <ul aria-label={label} className="sr-only">
      {items.map(({ id, name }) => (
        <li key={id}>{name}</li>
      ))}
    </ul>
  );
}

/** Textos das sete paradas da seção Tecnologias e Skills. */
export function TechnologyStopPanels(props: TechnologyStopPanelsProps) {
  const { visibleStop, onReturnToPlanet, onReadNextSection } = props;

  return (
    <>
      <StopPanel isVisible={visibleStop === "datacenter"} title={technologiesOverviewData.title}>
        <p>{technologiesOverviewData.description}</p>
      </StopPanel>
      {areaStopsData.map(({ area, title, tagline, description, hint }) => (
        <StopPanel key={area} isVisible={visibleStop === area} title={title} size="small">
          <p className="text-[clamp(18px,1.6vw,24px)] text-white narrow:text-[17px]">{tagline}</p>
          <p>{description}</p>
          {hint && <p className="text-[15px] text-apricot">{hint}</p>}
          <SpokenList
            label="Tecnologias"
            items={technologyAreasData.find(({ id }) => id === area)?.technologies ?? []}
          />
        </StopPanel>
      ))}
      <StopPanel isVisible={visibleStop === "skills"} title={skillsStopData.title} size="small">
        <p>{skillsStopData.belief}</p>
        <p className="narrow:hidden short:hidden">{skillsStopData.practice}</p>
        <SpokenList label="Skills" items={skillsData} />
        <div className="flex flex-wrap items-center gap-3.5">
          <PillButton
            variant="secondary"
            className="narrow:hidden low:!min-h-[46px]"
            onClick={onReturnToPlanet}
          >
            Voltar ao planeta
          </PillButton>
          <p className="flex-1 text-[15px]">
            A seguir: Contato, por enquanto{" "}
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
