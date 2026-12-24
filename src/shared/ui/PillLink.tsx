"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/shared/analytics/google-analytics";
import { pillClassName, type PillVariant } from "./pill-class-name";

interface PillLinkProps {
  href: string;
  /** Nome do destino registrado no Google Analytics. */
  destination: string;
  variant?: PillVariant;
  children: ReactNode;
}

/** Link com cara de botão para um site externo, em outra aba. */
export function PillLink({ href, destination, variant = "primary", children }: PillLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={pillClassName(variant)}
      onClick={() => trackEvent("clique_link_externo", { destino: destination })}
    >
      {children}
    </a>
  );
}
