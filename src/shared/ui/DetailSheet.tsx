"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { LineIcon } from "./LineIcon";
import { PillButton } from "./PillButton";

/**
 * Imagem larga de um sistema, página em pé de um documento, selo de uma credencial,
 * marca de quem emitiu ou só texto.
 */
export type DetailSheetLayout = "screenshot" | "document" | "badge" | "brand" | "text";

export interface DetailSheetControls {
  isOpen: boolean;
  /** Ponto da tela de onde o painel sai, em porcentagem. */
  origin: { x: number; y: number };
  onClose: () => void;
  /** Ausente quando a Nimba está desligada. */
  onRepeatNarration?: () => void;
}

interface DetailSheetProps extends DetailSheetControls {
  layout: DetailSheetLayout;
  title: string;
  subtitle: string;
  dateLabel: string;
  /** Ausente no formato só de texto. */
  figure?: ReactNode;
  children: ReactNode;
}

const layoutClassNames: Readonly<Record<DetailSheetLayout, string>> = {
  screenshot: "grid-cols-[1.12fr_1fr] w-[min(1180px,100%)]",
  document: "grid-cols-[auto_1fr] w-[min(1000px,100%)]",
  badge: "grid-cols-[.8fr_1.2fr] w-[min(980px,100%)]",
  brand: "grid-cols-[.7fr_1fr] w-[min(900px,100%)]",
  text: "grid-cols-1 w-[min(620px,100%)]",
};
/** O selo flutua sobre o painel. As outras imagens ganham uma moldura. */
const framedFigureClassName =
  "overflow-hidden rounded-[14px] bg-[#0a1638] shadow-[0_18px_50px_rgb(0_3_20/0.55)]";
const badgeFigureClassName = "grid place-items-center";
const iconButtonClassName =
  "absolute top-[18px] z-10 !min-h-12 !px-3.5 narrow:top-3 narrow:!bg-[#040c2c]/85";

/** Painel que se abre por cima da cena com os detalhes de um projeto ou documento. */
export function DetailSheet(props: DetailSheetProps) {
  const { isOpen, origin, onClose, onRepeatNarration, layout } = props;
  const { title, subtitle, dateLabel, figure, children } = props;
  const titleId = useId();
  const sheet = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const transformOrigin = `${origin.x}% ${origin.y}%`;

  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement;
    closeButton.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (sheet.current) sheet.current.scrollTop = 0;
  }, [title]);

  return (
    <div
      ref={sheet}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className={`fixed inset-0 z-[60] grid touch-pan-y place-items-center overflow-auto px-[clamp(16px,4vw,64px)] pb-[92px] pt-7 backdrop-blur-[9px] transition-[opacity,visibility] duration-500 [perspective:1500px] narrow:place-items-start narrow:p-3.5 narrow:pb-[150px] ${isOpen ? "visible opacity-100" : "invisible opacity-0"}`}
      style={{
        background: `radial-gradient(circle at ${transformOrigin}, rgb(10 30 90 / 0.5), rgb(1 4 14 / 0.84) 62%)`,
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <article
        className={`relative grid items-center gap-[clamp(24px,3vw,52px)] rounded-[26px] border-[1.5px] border-[#96d0ff]/55 bg-[linear-gradient(160deg,rgb(24_56_142/0.94),rgb(8_20_64/0.96)_62%)] p-[clamp(22px,2.6vw,42px)] shadow-[0_40px_120px_rgb(0_2_14/0.7)] transition-transform duration-[800ms] ease-settle narrow:w-full narrow:grid-cols-1 narrow:gap-4 narrow:p-[18px] ${layoutClassNames[layout]} ${isOpen ? "" : "[transform:translateZ(-700px)_rotateY(-24deg)_rotateX(7deg)]"}`}
        style={{ transformOrigin }}
      >
        {onRepeatNarration && (
          <PillButton
            variant="secondary"
            className={`${iconButtonClassName} right-[76px] narrow:right-[70px]`}
            aria-label="Repetir a última fala da Nimba"
            onClick={onRepeatNarration}
          >
            <LineIcon>
              <path d="M5 12a7 7 0 1 0 2.3-5.2M7 3v4.2h4.2" />
            </LineIcon>
          </PillButton>
        )}
        <PillButton
          ref={closeButton}
          variant="secondary"
          className={`${iconButtonClassName} right-[18px] narrow:right-3`}
          aria-label="Fechar detalhes"
          onClick={onClose}
        >
          <LineIcon>
            <path d="M6 6l12 12M18 6L6 18" />
          </LineIcon>
        </PillButton>
        {figure && (
          <figure className={layout === "badge" ? badgeFigureClassName : framedFigureClassName}>
            {figure}
          </figure>
        )}
        <div className="narrow:text-[15px] narrow:leading-[1.45] low:text-[15.5px] low:leading-[1.45]">
          <h2
            id={titleId}
            className={`text-balance pr-[116px] text-[clamp(30px,3vw,46px)] font-light leading-[1.14] tracking-[-0.022em] narrow:text-[28px] ${figure ? "narrow:pr-0" : ""}`}
          >
            {title}
          </h2>
          <p className="mt-1 text-[clamp(18px,1.4vw,21px)]">{subtitle}</p>
          <p className="mt-1 text-[15px] text-apricot">{dateLabel}</p>
          <div className="mt-3 space-y-3.5 text-[#e3ebfb] low:space-y-2.5">{children}</div>
        </div>
      </article>
    </div>
  );
}
