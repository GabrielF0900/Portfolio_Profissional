import { PillButton } from "@/shared/ui/PillButton";
import { RevealPanel } from "@/shared/ui/RevealPanel";

interface TourChoiceProps {
  isVisible: boolean;
  onStartTour: () => void;
  onExplore: () => void;
}

export function TourChoice({ isVisible, onStartTour, onExplore }: TourChoiceProps) {
  return (
    <RevealPanel
      isVisible={isVisible}
      role="group"
      aria-label="Escolha como visitar"
      className="bottom-[clamp(136px,19vh,190px)] right-[calc(29vw-260px)] flex w-[520px] justify-center gap-3.5 narrow:inset-x-6 narrow:bottom-[150px] narrow:w-auto narrow:flex-col narrow:gap-2.5"
    >
      <PillButton onClick={onStartTour}>Visita guiada</PillButton>
      <PillButton variant="secondary" onClick={onExplore}>
        Explorar por conta própria
      </PillButton>
    </RevealPanel>
  );
}
