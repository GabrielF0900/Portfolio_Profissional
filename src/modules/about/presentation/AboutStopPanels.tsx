import { DownloadLink } from "@/shared/ui/DownloadLink";
import { EmphasizedText } from "@/shared/ui/EmphasizedText";
import { PillButton } from "@/shared/ui/PillButton";
import { StopPanel } from "@/shared/ui/StopPanel";
import type { AboutStop } from "../domain/about-stop";
import { profileData } from "../infrastructure/profile-data";

interface AboutStopPanelsProps {
  /** Parada com o texto na tela, ou null enquanto a câmera voa. */
  visibleStop: AboutStop | null;
  onReturnToPlanet: () => void;
  onReadNextSection: () => void;
}

const strengthStops: readonly AboutStop[] = [
  "cloud-first",
  "attention-to-detail",
  "agile-culture",
];

/** Textos das seis paradas da seção Sobre. */
export function AboutStopPanels(props: AboutStopPanelsProps) {
  const { visibleStop, onReturnToPlanet, onReadNextSection } = props;
  const { displayName, role, biography, highlightedTerms, strengths, goal, resume } = profileData;

  return (
    <>
      <StopPanel isVisible={visibleStop === "arrival"} title="Salvador, onde tudo começa.">
        <p>O Farol da Barra ilumina a chegada.</p>
      </StopPanel>
      <StopPanel isVisible={visibleStop === "portrait"} title="Sobre mim">
        <p className="text-[clamp(19px,1.6vw,24px)] text-white narrow:text-[17px]">
          Olá, sou <strong className="font-bold">{displayName}.</strong>
        </p>
        <p>{role}</p>
        {biography.map((paragraph) => (
          <p key={paragraph}>
            <EmphasizedText text={paragraph} terms={highlightedTerms} />
          </p>
        ))}
      </StopPanel>
      {strengths.map(({ title, description }, index) => (
        <StopPanel key={title} isVisible={visibleStop === strengthStops[index]} title={title}>
          <p>{description}</p>
        </StopPanel>
      ))}
      <StopPanel isVisible={visibleStop === "goal"} title="Objetivo" size="small">
        <p>{goal}</p>
        <div className="flex flex-wrap gap-3.5 pt-2.5 narrow:gap-2.5 narrow:pt-1.5">
          <DownloadLink
            href={resume.url}
            fileName={resume.fileName}
            analyticsEvent="download_cv"
          >
            Baixar currículo
          </DownloadLink>
          <PillButton variant="secondary" onClick={onReturnToPlanet}>
            Voltar ao planeta
          </PillButton>
        </div>
        <p className="text-[15px]">
          A próxima parada é Experiência, por enquanto{" "}
          <button type="button" className="text-link" onClick={onReadNextSection}>
            na versão em texto
          </button>
          .
        </p>
      </StopPanel>
    </>
  );
}
