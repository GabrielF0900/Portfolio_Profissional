"use client";

import { StopPanel } from "@/shared/ui/StopPanel";
import type { ContactStop } from "../domain/contact-stop";
import { connectedPlanetStopData, contactPathsStopData } from "../infrastructure/contact-stops-data";
import { ContactPathList } from "./ContactPathList";
import { FarewellPanel } from "./FarewellPanel";

interface ContactStopPanelsProps {
  /** Parada com o texto na tela, ou null enquanto a câmera voa. */
  visibleStop: ContactStop | null;
  onFocusDetail: (id: string | null) => void;
  onFollowLink: () => void;
  onRestart: () => void;
  onReturnToPlanet: () => void;
}

/** Textos das três paradas da seção Contato. */
export function ContactStopPanels(props: ContactStopPanelsProps) {
  const { visibleStop, onFocusDetail, onFollowLink, onRestart, onReturnToPlanet } = props;

  return (
    <>
      <StopPanel
        isVisible={visibleStop === "connected-planet"}
        title={connectedPlanetStopData.title}
      >
        <p>{connectedPlanetStopData.description}</p>
      </StopPanel>
      <StopPanel
        isVisible={visibleStop === "contact-paths"}
        title={contactPathsStopData.title}
        size="dense"
      >
        <p>{contactPathsStopData.description}</p>
        <ContactPathList onFocusDetail={onFocusDetail} onFollowLink={onFollowLink} />
      </StopPanel>
      <FarewellPanel
        isVisible={visibleStop === "farewell"}
        onRestart={onRestart}
        onReturnToPlanet={onReturnToPlanet}
      />
    </>
  );
}
