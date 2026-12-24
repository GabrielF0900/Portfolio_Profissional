import { PillButton } from "@/shared/ui/PillButton";
import { RevealPanel } from "@/shared/ui/RevealPanel";

interface LoadingScreenProps {
  isVisible: boolean;
  isReady: boolean;
  percentage: number;
  onStart: () => void;
  onOpenTextVersion: () => void;
}

export function LoadingScreen(props: LoadingScreenProps) {
  const { isVisible, isReady, percentage, onStart, onOpenTextVersion } = props;

  return (
    <RevealPanel
      isVisible={isVisible}
      className="inset-x-0 bottom-[clamp(12px,4vh,72px)] grid justify-items-center"
    >
      <div
        role="progressbar"
        aria-label="Carregamento da viagem"
        aria-valuenow={percentage}
        className={`col-start-1 row-start-1 w-[min(300px,56vw)] text-center transition-[opacity,visibility] duration-500 ${isReady ? "invisible opacity-0" : ""}`}
      >
        <div className="mb-4 h-px bg-white/20">
          <div
            className="h-px origin-left bg-white"
            style={{ transform: `scaleX(${percentage / 100})` }}
          />
        </div>
        <p className="font-display text-sm tabular-nums">{percentage}</p>
      </div>
      <div
        className={`col-start-1 row-start-1 grid justify-items-center transition-[opacity,visibility] delay-200 duration-1000 ${isReady ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        <PillButton onClick={onStart}>Iniciar</PillButton>
        <p className="mt-3.5 text-sm text-haze">Com som. Use fones, se puder.</p>
      </div>
      <button
        type="button"
        onClick={onOpenTextVersion}
        className="text-link mt-2 min-h-11 text-sm text-haze"
      >
        Prefiro a versão em texto
      </button>
    </RevealPanel>
  );
}
