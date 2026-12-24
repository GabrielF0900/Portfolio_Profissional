import { EmphasizedText } from "@/shared/ui/EmphasizedText";
import { PillButton } from "@/shared/ui/PillButton";
import { RevealPanel } from "@/shared/ui/RevealPanel";
import { farewellStopData } from "../infrastructure/contact-stops-data";

interface FarewellPanelProps {
  isVisible: boolean;
  onRestart: () => void;
  onReturnToPlanet: () => void;
}

/** Última tela da viagem, no centro, sobre o planeta e abaixo do nome escrito com estrelas. */
export function FarewellPanel({ isVisible, onRestart, onReturnToPlanet }: FarewellPanelProps) {
  const { title, message, emphasis } = farewellStopData;
  return (
    <RevealPanel
      isVisible={isVisible}
      className="panel-shade inset-x-6 top-[64%] mx-auto max-w-[1000px] text-center text-[#e3ebfb] narrow:top-[56%]"
    >
      <h2 className="sr-only">{title}</h2>
      <p className="text-balance text-[clamp(21px,2.1vw,34px)] font-light leading-[1.3] text-star">
        <EmphasizedText text={message} terms={emphasis} />
      </p>
      <div className="mt-[clamp(16px,3vh,28px)] flex justify-center gap-3.5 narrow:mx-auto narrow:max-w-[340px] narrow:flex-col narrow:gap-2.5">
        <PillButton onClick={onRestart}>Rever a viagem</PillButton>
        <PillButton variant="secondary" onClick={onReturnToPlanet}>
          Explorar o planeta
        </PillButton>
      </div>
    </RevealPanel>
  );
}
