"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/shared/analytics/google-analytics";

interface ExternalLinkProps {
  href: string;
  /** Nome do destino registrado no Google Analytics. */
  destination: string;
  children: ReactNode;
}

export function ExternalLink({ href, destination, children }: ExternalLinkProps) {
  const opensNewTab = !href.startsWith("mailto:");

  return (
    <a
      href={href}
      className="text-link"
      onClick={() => trackEvent("clique_link_externo", { destino: destination })}
      {...(opensNewTab && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </a>
  );
}
