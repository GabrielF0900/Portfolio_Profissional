"use client";

import type { Store } from "@/shared/state/create-store";
import { useStore } from "@/shared/state/use-store";
import type { CaptionState } from "../application/Narrator";

interface CaptionsProps {
  captions: Store<CaptionState>;
  /** Alinha a legenda à Nimba, que nessa cena fica à direita. */
  isBesideNimba: boolean;
}

/** Legenda no ritmo da voz. Leitores de tela recebem a fala inteira de uma vez. */
export function Captions({ captions, isBesideNimba }: CaptionsProps) {
  const words = useStore(captions, (state) => state.words);
  const revealedWords = useStore(captions, (state) => state.revealedWords);
  const isVisible = useStore(captions, (state) => state.isVisible);
  const position = isBesideNimba
    ? "left-[71%] w-[min(520px,46vw)] narrow:left-1/2 narrow:w-[calc(100vw-48px)]"
    : "left-1/2 w-[min(760px,calc(100vw-48px))]";

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {words.join(" ")}
      </p>
      <p
        aria-hidden="true"
        className={`caption-shade pointer-events-none fixed bottom-[34px] -translate-x-1/2 text-balance text-center text-[clamp(17px,1.35vw,21px)] leading-[1.45] text-shadow-dark transition-opacity duration-500 ${position} ${isVisible ? "opacity-100" : "opacity-0"}`}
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
