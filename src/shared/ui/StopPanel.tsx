import type { ReactNode } from "react";
import { RevealPanel } from "./RevealPanel";

/** Largura em telas largas, para não cobrir o que a cena mostra. */
type StopPanelSize = "regular" | "small" | "dense";

interface StopPanelProps {
  isVisible: boolean;
  title: string;
  /** "dense" traz mais texto e diminui as letras em telas baixas. */
  size?: StopPanelSize;
  children: ReactNode;
}

const sizeClassNames: Readonly<Record<StopPanelSize, string>> = {
  regular: "w-[min(540px,39vw)]",
  small: "w-[min(440px,31vw)]",
  dense: "w-[min(500px,35vw)] low:text-[15.5px] low:leading-[1.46]",
};
const titleClassNames: Readonly<Record<StopPanelSize, string>> = {
  regular: "",
  small: "",
  dense: "low:text-[clamp(28px,3vw,40px)]",
};
const contentClassNames: Readonly<Record<StopPanelSize, string>> = {
  regular: "",
  small: "",
  dense: "low:mt-[11px] low:space-y-[11px]",
};

/** Texto de uma parada da visita, à esquerda da cena ou embaixo dela no celular. */
export function StopPanel({ isVisible, title, size = "regular", children }: StopPanelProps) {
  return (
    <RevealPanel
      isVisible={isVisible}
      className={`panel-shade staged-reveal ${isVisible ? "is-revealed" : ""} left-[clamp(24px,6.4vw,120px)] top-1/2 text-[#e3ebfb] [translate:0_-56%] narrow:inset-x-6 narrow:bottom-[192px] narrow:top-auto narrow:w-auto narrow:text-[15px] narrow:leading-[1.42] narrow:[translate:none] ${sizeClassNames[size]}`}
    >
      <h2
        className={`text-balance text-[clamp(32px,3.5vw,56px)] font-light leading-[1.14] tracking-[-0.022em] text-star narrow:text-[28px] ${titleClassNames[size]}`}
      >
        {title}
      </h2>
      <div
        className={`mt-[18px] max-w-[46ch] space-y-[18px] narrow:mt-2.5 narrow:space-y-2.5 ${contentClassNames[size]}`}
      >
        {children}
      </div>
    </RevealPanel>
  );
}
