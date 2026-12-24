import { useEffect, useRef, useState } from "react";
import { useGestureContainment } from "@/shared/ui/use-gesture-containment";
import type { JourneySection, SectionId } from "../domain/journey-section";
import { journeySectionsData } from "../infrastructure/journey-sections-data";

interface SectionRailProps {
  isVisible: boolean;
  /** Seção em que a pessoa está. */
  currentSection: SectionId;
  onSelect: (section: JourneySection) => void;
}

const ANNOUNCEMENT_MILLISECONDS = 3200;

/** Em telas estreitas, o nome da seção aparece quando ela muda e depois se recolhe. */
function useSectionAnnouncement(section: SectionId, isVisible: boolean): boolean {
  const [isAnnouncing, setAnnouncing] = useState(false);

  useEffect(() => {
    if (!isVisible) return;
    setAnnouncing(true);
    const timer = window.setTimeout(() => setAnnouncing(false), ANNOUNCEMENT_MILLISECONDS);
    return () => window.clearTimeout(timer);
  }, [section, isVisible]);

  return isAnnouncing;
}

/** Trilho à direita: mostra a seção atual e leva a qualquer outra com um clique. */
export function SectionRail({ isVisible, currentSection, onSelect }: SectionRailProps) {
  const rail = useRef<HTMLElement>(null);
  const [isExpanded, setExpanded] = useState(false);
  const isAnnouncing = useSectionAnnouncement(currentSection, isVisible);
  useGestureContainment(rail);

  useEffect(() => {
    if (!isExpanded) return;
    const collapse = ({ target }: PointerEvent) => {
      if (!rail.current?.contains(target as Node)) setExpanded(false);
    };
    window.addEventListener("pointerdown", collapse, true);
    return () => window.removeEventListener("pointerdown", collapse, true);
  }, [isExpanded]);

  const getLabelVisibility = (isCurrent: boolean) => {
    if (isExpanded) return "opacity-100";
    if (!isCurrent) return "opacity-0";
    return isAnnouncing ? "opacity-100" : "opacity-100 narrow:opacity-0";
  };

  return (
    <nav
      ref={rail}
      aria-label="Seção atual e atalhos"
      className={`fixed right-[clamp(8px,0.9vw,18px)] top-1/2 z-30 -translate-y-1/2 transition-[opacity,visibility] duration-700 narrow:right-0 narrow:top-[36%] ${isVisible ? "visible opacity-100" : "invisible opacity-0"} ${isExpanded ? "" : "pointer-events-none"}`}
      onPointerEnter={({ pointerType }) => pointerType === "mouse" && setExpanded(true)}
      onPointerLeave={({ pointerType }) => pointerType === "mouse" && setExpanded(false)}
      onFocus={({ target }) => target.matches(":focus-visible") && setExpanded(true)}
      onBlur={({ relatedTarget }) =>
        !rail.current?.contains(relatedTarget as Node) && setExpanded(false)
      }
    >
      <ul
        className={`rounded-2xl py-1.5 transition-colors duration-300 ${isExpanded ? "bg-[#050d26]/90" : ""}`}
      >
        {journeySectionsData.map((section) => {
          const isCurrent = section.id === currentSection;
          return (
            <li key={section.id} className="flex justify-end">
              <button
                type="button"
                aria-label={section.label}
                aria-current={isCurrent ? "location" : undefined}
                className="group flex min-h-9 items-center justify-end narrow:min-h-[34px]"
                onClick={({ nativeEvent }) => {
                  /* no toque, o primeiro toque abre os nomes e o segundo escolhe */
                  const isTouch = (nativeEvent as PointerEvent).pointerType === "touch";
                  if (isTouch && !isExpanded) {
                    setExpanded(true);
                    return;
                  }
                  setExpanded(false);
                  if (!isCurrent) onSelect(section);
                }}
              >
                <span
                  className={`whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold text-shadow-dark transition-opacity duration-300 group-hover:text-amber ${isCurrent ? "text-amber" : "text-white"} ${isExpanded ? "pointer-events-auto" : "bg-ink/65"} ${getLabelVisibility(isCurrent)}`}
                >
                  {section.label}
                </span>
                <span className="pointer-events-auto grid h-9 w-9 place-items-center narrow:h-[34px] narrow:w-7">
                  <span
                    className={`rounded-full transition-[width,height,background-color] duration-500 ${isCurrent ? "h-6 w-1.5 bg-amber" : "size-1.5 bg-[#c8daff]/60 group-hover:bg-white"}`}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
