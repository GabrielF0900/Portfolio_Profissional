import type { ReactNode } from "react";
import { RevealPanel } from "./RevealPanel";

interface StopPanelProps {
  isVisible: boolean;
  title: string;
  /** Largura em telas largas, para não cobrir o que a cena mostra. */
  size?: "regular" | "small";
  children: ReactNode;
}

const sizeClassNames = {
  regular: "w-[min(540px,39vw)]",
  small: "w-[min(440px,31vw)]",
};

/** Texto de uma parada da visita, à esquerda da cena ou embaixo dela no celular. */
export function StopPanel({ isVisible, title, size = "regular", children }: StopPanelProps) {
  return (
    <RevealPanel
      isVisible={isVisible}
      className={`panel-shade left-[clamp(24px,6.4vw,120px)] top-1/2 text-[#d3def4] [translate:0_-56%] narrow:inset-x-6 narrow:bottom-[192px] narrow:top-auto narrow:w-auto narrow:text-[15px] narrow:leading-[1.42] narrow:[translate:none] ${sizeClassNames[size]}`}
    >
      <h2 className="text-balance text-[clamp(32px,3.5vw,56px)] font-light leading-[1.14] tracking-[-0.022em] text-star narrow:text-[28px]">
        {title}
      </h2>
      <div className="mt-[18px] max-w-[46ch] space-y-[18px] narrow:mt-2.5 narrow:space-y-2.5">
        {children}
      </div>
    </RevealPanel>
  );
}
