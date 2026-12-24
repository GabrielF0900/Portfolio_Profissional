"use client";

import type { MouseEvent } from "react";
import { PillButton } from "@/shared/ui/PillButton";
import { StopPanel } from "@/shared/ui/StopPanel";
import { listOtherCertificates } from "../certification-queries";
import type { CertificationStop } from "../domain/certification-stop";
import { certificationStopsData } from "../infrastructure/certification-stops-data";
import { CertificateList } from "./CertificateList";

interface CertificationStopPanelsProps {
  /** Parada com o texto na tela, ou null enquanto a câmera voa. */
  visibleStop: CertificationStop | null;
  onFocusDetail: (id: string | null) => void;
  onOpenDetail: (id: string, event: MouseEvent<HTMLElement>) => void;
  onReturnToPlanet: () => void;
  onReadNextSection: () => void;
}

interface CredentialSummaryProps {
  level: string;
  dateLabel: string;
  description: string;
  complement?: string;
  hint: string;
}

const otherCertificates = listOtherCertificates();

function Level({ children }: { children: string }) {
  return (
    <p className="text-[clamp(18px,1.6vw,24px)] text-white narrow:text-[17px]">{children}</p>
  );
}

function CredentialSummary(props: CredentialSummaryProps) {
  const { level, dateLabel, description, complement, hint } = props;
  return (
    <>
      <div>
        <Level>{level}</Level>
        <p className="mt-1 text-[15px] text-apricot">{dateLabel}</p>
      </div>
      <p>{description}</p>
      {complement && <p className="narrow:hidden short:hidden">{complement}</p>}
      <p className="text-[15px] text-apricot">{hint}</p>
    </>
  );
}

/** Textos das seis paradas da seção Certificações. */
export function CertificationStopPanels(props: CertificationStopPanelsProps) {
  const { visibleStop, onFocusDetail, onOpenDetail, onReturnToPlanet, onReadNextSection } = props;
  const { overview, solutionsArchitect, cloudPractitioner, restart, inProgress } =
    certificationStopsData;

  return (
    <>
      <StopPanel isVisible={visibleStop === "overview"} title={overview.title}>
        <p>{overview.description}</p>
      </StopPanel>
      <StopPanel
        isVisible={visibleStop === "solutions-architect"}
        title={solutionsArchitect.title}
        size="dense"
      >
        <CredentialSummary {...solutionsArchitect} />
      </StopPanel>
      <StopPanel
        isVisible={visibleStop === "cloud-practitioner"}
        title={cloudPractitioner.title}
        size="dense"
      >
        <CredentialSummary {...cloudPractitioner} />
      </StopPanel>
      <StopPanel isVisible={visibleStop === "restart"} title={restart.title} size="dense">
        <CredentialSummary {...restart} />
      </StopPanel>
      <StopPanel isVisible={visibleStop === "in-progress"} title={inProgress.title} size="dense">
        <Level>{inProgress.level}</Level>
        {inProgress.certifications.map(({ name, description }) => (
          <p key={name}>
            <strong className="font-bold text-white">{name}</strong>, {description}
          </p>
        ))}
      </StopPanel>
      <StopPanel
        isVisible={visibleStop === "other-certificates"}
        title={certificationStopsData.otherCertificates.title}
        size="dense"
      >
        <CertificateList
          certificates={otherCertificates}
          onFocusDetail={onFocusDetail}
          onOpenDetail={onOpenDetail}
        />
        <div className="flex flex-wrap items-center gap-3.5">
          <PillButton
            variant="secondary"
            className="narrow:hidden low:!min-h-[46px]"
            onClick={onReturnToPlanet}
          >
            Voltar ao planeta
          </PillButton>
          <p className="flex-1 text-[15px]">
            A seguir: Projetos, por enquanto{" "}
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
