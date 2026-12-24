import type { ReactNode } from "react";
import { NameLogo } from "@/modules/opening";
import { LineIcon } from "@/shared/ui/LineIcon";

interface JourneyHeaderProps {
  isVisible: boolean;
  isNimbaEnabled: boolean;
  isSoundEnabled: boolean;
  isMenuOpen: boolean;
  canRepeat: boolean;
  onToggleNimba: () => void;
  onRepeat: () => void;
  onToggleSound: () => void;
  onToggleMenu: () => void;
}

const buttonClassName =
  "flex min-h-11 items-center gap-2 rounded-full px-3.5 text-[15px] font-semibold transition-colors hover:bg-[#78a0ff]/15 disabled:pointer-events-none disabled:opacity-40 aria-[pressed=false]:text-[#93a2c2]";

/** Em telas estreitas o texto fica só para leitores de tela. */
function CollapsibleLabel({ children }: { children: ReactNode }) {
  return <span className="narrow:sr-only">{children}</span>;
}

export function JourneyHeader(props: JourneyHeaderProps) {
  const { isVisible, isNimbaEnabled, isSoundEnabled, isMenuOpen, canRepeat } = props;

  return (
    <header
      role="group"
      aria-label="Controles da viagem"
      className={`header-shade fixed inset-x-0 top-0 z-50 flex items-center gap-2 px-[clamp(24px,2.6vw,48px)] py-6 transition-[opacity,visibility] duration-1000 narrow:gap-0 narrow:py-3.5 narrow:pl-5 narrow:pr-3 ${isVisible ? "visible opacity-100" : "invisible opacity-0"}`}
    >
      <NameLogo className="mr-auto h-[15px] narrow:h-3" />
      <button
        type="button"
        aria-pressed={isNimbaEnabled}
        className={buttonClassName}
        onClick={props.onToggleNimba}
      >
        <LineIcon>
          <path d="M12 12c0-1.4 2-1.2 2 .4 0 2.2-4.4 2.2-4.4-.6 0-3.4 6.8-3.6 6.8.6 0 5-9.4 4.8-9.4-.6 0-5.8 9.6-7.4 12-1.6" />
        </LineIcon>
        <CollapsibleLabel>{isNimbaEnabled ? "Nimba ligada" : "Nimba desligada"}</CollapsibleLabel>
      </button>
      <button
        type="button"
        disabled={!canRepeat || !isNimbaEnabled}
        aria-label="Repetir fala da Nimba"
        className={buttonClassName}
        onClick={props.onRepeat}
      >
        <LineIcon>
          <path d="M5 12a7 7 0 1 0 2.3-5.2M7 3v4.2h4.2" />
        </LineIcon>
        <CollapsibleLabel>Repetir fala</CollapsibleLabel>
      </button>
      <button
        type="button"
        aria-pressed={isSoundEnabled}
        className={buttonClassName}
        onClick={props.onToggleSound}
      >
        <LineIcon>
          {isSoundEnabled && <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3" />}
          <path d="M4 12h.01M8 12h.01M12 12h.01M16 12h.01M20 12h.01" />
        </LineIcon>
        <CollapsibleLabel>{isSoundEnabled ? "Som ligado" : "Som desligado"}</CollapsibleLabel>
      </button>
      <button
        type="button"
        aria-expanded={isMenuOpen}
        aria-controls="menu"
        className={buttonClassName}
        onClick={props.onToggleMenu}
      >
        <LineIcon>
          <path d={isMenuOpen ? "M6 6l12 12M18 6L6 18" : "M4 9h16M4 15h16"} />
        </LineIcon>
        {isMenuOpen ? "Fechar" : "Menu"}
      </button>
    </header>
  );
}
