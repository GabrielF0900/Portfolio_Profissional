import { LineIcon } from "@/shared/ui/LineIcon";
import { PillButton } from "@/shared/ui/PillButton";
import type { SectionTour } from "../domain/section-tour";

interface SectionNavigationProps {
  tour: SectionTour;
  /** Parada atual, ou null fora da seção. */
  stopIndex: number | null;
  onStep: (direction: 1 | -1) => void;
  onSelectStop: (index: number) => void;
}

/** Botões e pontos para passear pelas paradas de uma seção. */
export function SectionNavigation(props: SectionNavigationProps) {
  const { tour, stopIndex, onStep, onSelectStop } = props;
  const { title, stops, nextSection } = tour;
  const visibility = stopIndex === null ? "invisible opacity-0" : "visible opacity-100";

  return (
    <div
      role="group"
      aria-label={`Navegar pela seção ${title}`}
      className={`fixed bottom-[clamp(26px,5vh,48px)] left-[clamp(24px,6.4vw,120px)] flex items-center gap-3 transition-[opacity,visibility] duration-700 narrow:bottom-[22px] narrow:left-6 ${visibility}`}
    >
      <PillButton
        variant="secondary"
        className="!min-h-12 !px-3.5"
        aria-label="Parada anterior"
        disabled={!stopIndex}
        onClick={() => onStep(-1)}
      >
        <LineIcon>
          <path d="M15 5l-7 7 7 7" />
        </LineIcon>
      </PillButton>
      <PillButton
        variant="secondary"
        className="!min-h-12 !px-6 [&[hidden]]:hidden"
        hidden={stopIndex === stops.length - 1 && !nextSection}
        onClick={() => onStep(1)}
      >
        Próximo
      </PillButton>
      <div className="ml-1.5 flex rounded-full bg-[#02081c]/50 px-2 narrow:ml-0">
        {stops.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            aria-label={label}
            aria-current={index === stopIndex ? "step" : undefined}
            title={label}
            className="group grid h-11 w-7 place-items-center aria-[current=step]:w-8 narrow:w-[19px] narrow:aria-[current=step]:w-7"
            onClick={() => onSelectStop(index)}
          >
            <span className="h-2 w-2 rounded-full bg-[#c8daff]/40 transition-[width,background-color] duration-500 group-hover:bg-white group-aria-[current=step]:w-[22px] group-aria-[current=step]:bg-amber" />
          </button>
        ))}
      </div>
      <span className="sr-only">
        {stopIndex !== null && `${stopIndex + 1} de ${stops.length}: ${stops[stopIndex].label}`}
      </span>
    </div>
  );
}
