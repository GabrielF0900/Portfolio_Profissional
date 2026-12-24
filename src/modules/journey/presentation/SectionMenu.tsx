import { useEffect, useRef } from "react";
import type { JourneySection, SectionId } from "../domain/journey-section";
import { journeySectionsData } from "../infrastructure/journey-sections-data";

interface SectionMenuProps {
  isOpen: boolean;
  onSelect: (section: JourneySection) => void;
  onOpenTextVersion: (section: SectionId) => void;
}

export function SectionMenu({ isOpen, onSelect, onOpenTextVersion }: SectionMenuProps) {
  const firstButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) firstButton.current?.focus();
  }, [isOpen]);

  return (
    <nav
      id="menu"
      aria-label="Seções"
      className={`fixed inset-0 z-40 grid content-center overflow-auto bg-[#01040e]/85 px-[clamp(24px,6.4vw,120px)] pb-10 pt-24 backdrop-blur-lg transition-[opacity,visibility] duration-300 ${isOpen ? "visible opacity-100" : "invisible opacity-0"}`}
    >
      <ul>
        {journeySectionsData.map((section, index) => (
          <li
            key={section.id}
            className="flex flex-wrap items-baseline gap-x-4 text-[clamp(23px,4.6vh,44px)] font-light leading-[1.42] tracking-tight"
          >
            <button
              ref={index === 0 ? firstButton : undefined}
              type="button"
              className="min-h-11 transition-colors hover:text-amber"
              onClick={() => onSelect(section)}
            >
              {section.label}
            </button>
            {section.setting && (
              <small className="text-sm tracking-normal text-[#93a2c2]">
                {section.hasScene ? section.setting : `${section.setting}, por enquanto em texto`}
              </small>
            )}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="text-link mt-6 min-h-11 justify-self-start text-haze"
        onClick={() => onOpenTextVersion("inicio")}
      >
        Abrir a versão em texto
      </button>
    </nav>
  );
}
