"use client";

import { useEffect, type ReactNode } from "react";
import { trackEvent } from "@/shared/analytics/google-analytics";
import { PillButton } from "@/shared/ui/PillButton";
import type { SectionId } from "../domain/journey-section";

interface TextVersionFrameProps {
  /** Seção pedida, ou null enquanto a viagem 3D cobre a página. */
  section: SectionId | null;
  notice: string | null;
  onReturn: () => void;
  children: ReactNode;
}

function trackViewedSections(): () => void {
  const viewed = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting || viewed.has(target.id)) continue;
        viewed.add(target.id);
        trackEvent("secao_visualizada", { secao: target.id });
      }
    },
    /* a faixa central da tela: funciona também com seções mais altas que ela */
    { rootMargin: "-45% 0px -45% 0px" },
  );
  document.querySelectorAll("section[id]").forEach((section) => observer.observe(section));
  return () => observer.disconnect();
}

/**
 * O conteúdo inteiro existe no HTML desde o servidor, para buscadores, leitores de tela e
 * navegadores sem 3D. Durante a viagem ele fica escondido atrás da cena.
 */
export function TextVersionFrame({ section, notice, onReturn, children }: TextVersionFrameProps) {
  const isOpen = section !== null;

  useEffect(() => {
    document.documentElement.classList.toggle("is-traveling", !isOpen);
    if (!section) return;
    document.getElementById(section)?.scrollIntoView();
    return trackViewedSections();
  }, [isOpen, section]);

  return (
    <div className="text-version">
      {notice && (
        <p role="alert" className="sticky top-0 z-10 bg-panel-light px-6 py-3 text-center">
          {notice}
        </p>
      )}
      {children}
      {isOpen && !notice && (
        <PillButton className="!fixed bottom-6 right-6 z-10 shadow-ember" onClick={onReturn}>
          Voltar para a viagem 3D
        </PillButton>
      )}
    </div>
  );
}
