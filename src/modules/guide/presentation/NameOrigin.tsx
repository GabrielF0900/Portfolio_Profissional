import type { ReactNode } from "react";
import { RevealPanel } from "@/shared/ui/RevealPanel";

/** 1: nimbus. 2: o A de agente. 3: o nome completo. */
export type NameOriginStep = 1 | 2 | 3;

function OriginPart({ isShown, children }: { isShown: boolean; children: ReactNode }) {
  return (
    <span
      className={`text-center transition-[opacity,transform] duration-700 ease-settle ${isShown ? "opacity-100" : "translate-y-2.5 opacity-0"}`}
    >
      {children}
    </span>
  );
}

function Meaning({ children }: { children: ReactNode }) {
  return <small className="block font-sans text-sm text-haze">{children}</small>;
}

/** Mostra a origem do nome da Nimba enquanto ela conta. */
export function NameOrigin({ step }: { step: NameOriginStep | null }) {
  const currentStep = step ?? 0;

  return (
    <RevealPanel
      isVisible={step !== null}
      aria-hidden="true"
      className="bottom-[clamp(118px,19vh,190px)] left-[71%] -ml-[280px] flex w-[560px] items-start justify-center gap-5 font-display text-[clamp(19px,1.75vw,26px)] leading-[1.3] text-shadow-dark narrow:inset-x-0 narrow:bottom-auto narrow:top-1/2 narrow:ml-0 narrow:w-auto narrow:gap-3 narrow:text-[17px]"
    >
      <OriginPart isShown={currentStep >= 1}>
        nimbus<Meaning>nuvem, em latim</Meaning>
      </OriginPart>
      <OriginPart isShown={currentStep >= 2}>
        <span className="text-[#8fb4ff]">+</span>
      </OriginPart>
      <OriginPart isShown={currentStep >= 2}>
        A<Meaning>de agente</Meaning>
      </OriginPart>
      <OriginPart isShown={currentStep >= 3}>
        <span className="text-[#8fb4ff]">=</span> <span className="text-amber">NIMBA</span>
      </OriginPart>
    </RevealPanel>
  );
}
