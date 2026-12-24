import { PillButton } from "@/shared/ui/PillButton";
import { RevealPanel } from "@/shared/ui/RevealPanel";

interface WelcomePanelProps {
  isVisible: boolean;
  headline: string;
  positioning: string;
  onStartVisit: () => void;
}

export function WelcomePanel({
  isVisible,
  headline,
  positioning,
  onStartVisit,
}: WelcomePanelProps) {
  return (
    <RevealPanel
      isVisible={isVisible}
      className="left-[clamp(24px,6.4vw,120px)] top-1/2 -mt-48 w-[min(620px,47vw)] short:-mt-32 narrow:inset-x-6 narrow:top-[88px] narrow:mt-0 narrow:w-auto"
    >
      <h2 className="text-balance text-[clamp(36px,4.35vw,70px)] font-light leading-[1.12] tracking-[-0.025em]">
        {headline}
      </h2>
      <p className="mb-9 mt-6 max-w-[34ch] text-[clamp(16px,1.3vw,20px)] text-haze narrow:mb-5 narrow:mt-4">
        {positioning}
      </p>
      <PillButton onClick={onStartVisit}>Começar a visita</PillButton>
    </RevealPanel>
  );
}
