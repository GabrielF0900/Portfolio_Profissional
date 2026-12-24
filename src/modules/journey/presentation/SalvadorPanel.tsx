import { PillButton } from "@/shared/ui/PillButton";
import { RevealPanel } from "@/shared/ui/RevealPanel";

interface SalvadorPanelProps {
  isVisible: boolean;
  onReadAbout: () => void;
  onExplore: () => void;
}

/** Fim provisório da visita, até a chegada a Salvador ganhar a sua cena. */
export function SalvadorPanel({ isVisible, onReadAbout, onExplore }: SalvadorPanelProps) {
  return (
    <RevealPanel
      isVisible={isVisible}
      className="panel-shade left-[clamp(24px,6.4vw,120px)] top-1/2 w-[min(480px,38vw)] -translate-y-1/2 narrow:inset-x-6 narrow:bottom-10 narrow:top-auto narrow:w-auto narrow:translate-y-0"
    >
      <h2 className="text-balance text-[clamp(32px,3.5vw,56px)] font-light leading-[1.14] tracking-[-0.022em] narrow:text-[28px]">
        Salvador, onde tudo começa.
      </h2>
      <p className="mt-5 max-w-[40ch] text-haze narrow:mt-3">
        A descida até o Farol da Barra ainda está em construção. Por enquanto, a seção Sobre está na
        versão em texto.
      </p>
      <div className="mt-7 flex flex-wrap gap-3.5 narrow:mt-4">
        <PillButton onClick={onReadAbout}>Ler a seção Sobre</PillButton>
        <PillButton variant="secondary" onClick={onExplore}>
          Explorar o planeta
        </PillButton>
      </div>
    </RevealPanel>
  );
}
