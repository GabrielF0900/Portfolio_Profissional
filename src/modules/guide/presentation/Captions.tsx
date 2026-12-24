"use client";

import type { Store } from "@/shared/state/create-store";
import { useStore } from "@/shared/state/use-store";
import type { CaptionState } from "../application/Narrator";

/** No centro, ao lado da Nimba, acima da navegação de uma seção ou sobre um painel de detalhes. */
export type CaptionPlacement = "center" | "beside-nimba" | "section" | "detail";

interface CaptionsProps {
  captions: Store<CaptionState>;
  placement: CaptionPlacement;
}

const placementClassNames: Readonly<Record<CaptionPlacement, string>> = {
  center: "bottom-[34px] left-1/2 w-[min(960px,calc(100vw-48px))]",
  "beside-nimba":
    "bottom-[34px] left-[71%] w-[min(520px,46vw)] narrow:left-1/2 narrow:w-[calc(100vw-48px)]",
  detail:
    "caption-over-detail bottom-3.5 left-1/2 z-[70] w-[min(980px,calc(100vw-32px))] !text-[16.5px]",
  section:
    "bottom-[34px] left-[71%] w-[min(520px,46vw)] narrow:bottom-[82px] narrow:left-1/2 narrow:w-[calc(100vw-32px)] narrow:text-wrap narrow:text-[15px] narrow:leading-[1.4] narrow:before:!top-0",
};

/** Legenda no ritmo da voz. Leitores de tela recebem a fala inteira de uma vez. */
export function Captions({ captions, placement }: CaptionsProps) {
  const words = useStore(captions, (state) => state.words);
  const revealedWords = useStore(captions, (state) => state.revealedWords);
  const isVisible = useStore(captions, (state) => state.isVisible);

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {words.join(" ")}
      </p>
      <p
        aria-hidden="true"
        className={`caption-shade pointer-events-none fixed -translate-x-1/2 text-balance text-center text-[clamp(17px,1.35vw,21px)] leading-[1.45] text-shadow-dark transition-opacity duration-500 ${placementClassNames[placement]} ${isVisible ? "opacity-100" : "opacity-0"}`}
      >
        {words.map((word, index) => (
          <span
            key={`${index}-${word}`}
            className={`transition-opacity duration-300 ${index < revealedWords ? "opacity-100" : "opacity-0"}`}
          >
            {word}{" "}
          </span>
        ))}
      </p>
    </>
  );
}
