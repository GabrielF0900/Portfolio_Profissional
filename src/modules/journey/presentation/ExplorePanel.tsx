import { MoonPhaseIcon, moonPhases } from "@/modules/space";
import { PillButton } from "@/shared/ui/PillButton";
import { RevealPanel } from "@/shared/ui/RevealPanel";

interface ExplorePanelProps {
  isVisible: boolean;
  moonPhaseIndex: number;
  onChooseMoonPhase: (index: number) => void;
  onEruption: () => void;
  onStartTour: () => void;
}

export function ExplorePanel(props: ExplorePanelProps) {
  const { isVisible, moonPhaseIndex, onChooseMoonPhase, onEruption, onStartTour } = props;

  return (
    <RevealPanel
      isVisible={isVisible}
      className="pointer-events-none inset-x-0 bottom-[104px] text-center short:bottom-[84px] narrow:bottom-[150px] [&_button]:pointer-events-auto"
    >
      <p className="mb-3 text-shadow-dark">Arraste para girar o planeta.</p>
      <div
        role="group"
        aria-label="Fases da Lua"
        className="mx-auto mb-4 flex w-max gap-0.5 rounded-full border border-mist/25 bg-ink/60 px-2 py-1 narrow:gap-0 narrow:px-1"
      >
        {moonPhases.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-pressed={index === moonPhaseIndex}
            title={name}
            className="grid size-11 place-items-center rounded-full transition-colors hover:bg-[#78a0ff]/20 aria-pressed:bg-amber/25 aria-pressed:ring-[1.5px] aria-pressed:ring-inset aria-pressed:ring-amber narrow:w-[38px]"
            onClick={() => onChooseMoonPhase(index)}
          >
            <MoonPhaseIcon phaseIndex={index} />
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-3 narrow:gap-2 narrow:px-3.5">
        <PillButton
          variant="secondary"
          className="motion-reduce:hidden narrow:flex-1 narrow:px-2 narrow:text-[15px]"
          onClick={onEruption}
        >
          Ver erupção solar
        </PillButton>
        <PillButton
          variant="secondary"
          className="narrow:flex-1 narrow:px-2 narrow:text-[15px]"
          onClick={onStartTour}
        >
          Fazer a visita guiada
        </PillButton>
      </div>
    </RevealPanel>
  );
}
