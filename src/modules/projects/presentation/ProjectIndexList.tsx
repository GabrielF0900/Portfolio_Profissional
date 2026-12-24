import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { useScrollContainment } from "@/shared/ui/use-scroll-containment";
import type { Project } from "../domain/project";

interface ProjectIndexListProps {
  projects: readonly Project[];
  isVisible: boolean;
  /** Projeto com a miniatura em cena. */
  displayedProject: string | null;
  /** Mostra a miniatura do projeto na cena. */
  onFocusDetail: (id: string | null) => void;
  onOpenDetail: (id: string, event: MouseEvent<HTMLElement>) => void;
}

const YEAR_LENGTH = 4;
/** Depois de a pessoa mexer na lista, ela não rola sozinha por um tempo. */
const MANUAL_SCROLL_MILLISECONDS = 8000;

function getOriginAndYear({ team, tagline, periodLabel }: Project): string {
  return `${team?.name ?? tagline}, ${periodLabel.slice(-YEAR_LENGTH)}`;
}

/** Traz o item para o meio da lista se ele estiver fora da parte visível. */
function scrollToItem(list: HTMLElement, item: HTMLElement): void {
  const top = item.offsetTop - list.offsetTop;
  const isInView =
    top >= list.scrollTop &&
    top + item.offsetHeight <= list.scrollTop + list.clientHeight;
  if (isInView) return;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  list.scrollTo({
    top: top - (list.clientHeight - item.offsetHeight) / 2,
    behavior: prefersReducedMotion ? "auto" : "smooth",
  });
}

/** Lista rolável dos outros projetos, que acompanha a miniatura em cena. */
export function ProjectIndexList(props: ProjectIndexListProps) {
  const { projects, isVisible, displayedProject, onFocusDetail, onOpenDetail } = props;
  const list = useRef<HTMLUListElement>(null);
  const items = useRef(new Map<string, HTMLElement>());
  const lastTouched = useRef(-Infinity);
  const isTouch = useRef(false);
  /* useScrollContainment segura os eventos dentro da lista, então eles são lidos na captura */
  useScrollContainment(list);
  /** No toque, o primeiro toque mostra a miniatura e o segundo abre os detalhes. */
  const [chosenProject, setChosenProject] = useState<string | null>(null);

  const markAsTouched = () => {
    lastTouched.current = performance.now();
  };
  const release = () => {
    onFocusDetail(null);
    setChosenProject(null);
  };

  useEffect(() => {
    const item = displayedProject && items.current.get(displayedProject);
    const wasJustTouched = performance.now() - lastTouched.current < MANUAL_SCROLL_MILLISECONDS;
    if (list.current && item && !wasJustTouched) scrollToItem(list.current, item);
  }, [displayedProject]);

  useEffect(() => {
    if (!isVisible) setChosenProject(null);
  }, [isVisible]);

  const selectProject = (slug: string, event: MouseEvent<HTMLElement>) => {
    const isFirstTouch = isTouch.current && chosenProject !== slug;
    if (!isFirstTouch) {
      onOpenDetail(slug, event);
      return;
    }
    setChosenProject(slug);
    onFocusDetail(slug);
  };

  return (
    <ul
      ref={list}
      aria-label="Outros projetos"
      className="-mr-3 max-h-[min(54vh,470px)] touch-pan-y overflow-auto pr-3 [scrollbar-color:rgb(150_200_255/0.5)_transparent] [scrollbar-width:thin] narrow:max-h-[208px]"
      onPointerDownCapture={markAsTouched}
      onWheelCapture={markAsTouched}
      onTouchMove={markAsTouched}
    >
      {projects.map((project) => {
        const { slug, shortTitle } = project;
        const isDisplayed = slug === displayedProject;
        return (
          <li key={slug} className="border-t border-mist/15 first:border-0">
            <button
              ref={(element) => {
                if (element) items.current.set(slug, element);
                else items.current.delete(slug);
              }}
              type="button"
              aria-label={`${shortTitle}: ver detalhes do projeto`}
              className={`flex min-h-7 w-full items-baseline justify-between gap-3.5 rounded-lg px-1.5 py-[3px] text-left text-[15px] leading-[1.3] text-white hover:bg-[#78aaff]/20 focus-visible:bg-[#78aaff]/20 narrow:min-h-11 narrow:items-center low:min-h-[25px] low:py-0.5 low:text-[14.5px] ${isDisplayed ? "bg-[#78aaff]/20 shadow-[inset_3px_0_0_#ffb070]" : ""}`}
              onPointerDownCapture={({ pointerType }: PointerEvent) => {
                isTouch.current = pointerType === "touch";
              }}
              onPointerEnter={({ pointerType }) => {
                if (pointerType !== "touch") onFocusDetail(slug);
              }}
              onPointerLeave={({ pointerType }) => {
                if (pointerType !== "touch") onFocusDetail(null);
              }}
              onFocus={({ currentTarget }) => {
                if (currentTarget.matches(":focus-visible")) onFocusDetail(slug);
              }}
              onBlur={release}
              onClick={(event) => selectProject(slug, event)}
            >
              <span className="font-semibold">{shortTitle}</span>
              <span className="whitespace-nowrap text-[13.5px] text-ice">
                {chosenProject === slug ? "Abrir detalhes" : getOriginAndYear(project)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
