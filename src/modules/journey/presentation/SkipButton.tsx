interface SkipButtonProps {
  label: string;
  isVisible: boolean;
  onSkip: () => void;
}

/** Botão discreto, no alto da tela, para passar adiante uma cena longa. */
export function SkipButton({ label, isVisible, onSkip }: SkipButtonProps) {
  return (
    <button
      type="button"
      className={`fixed right-[clamp(24px,2.6vw,48px)] top-[92px] min-h-11 rounded-full bg-panel/60 px-4 text-[15px] font-semibold text-white transition-[opacity,visibility,color,background-color] duration-500 hover:bg-panel-light/80 narrow:left-4 narrow:right-auto narrow:top-[62px] ${isVisible ? "visible opacity-100" : "invisible opacity-0"}`}
      onClick={onSkip}
    >
      {label}
    </button>
  );
}
