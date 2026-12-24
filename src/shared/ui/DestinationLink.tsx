"use client";

import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { trackEvent } from "@/shared/analytics/google-analytics";

export interface DestinationLinkTarget {
  url: string;
  /** Nome do arquivo, quando o link é um download. */
  downloadName?: string;
  /** Nome registrado no Google Analytics. */
  destination: string;
}

interface DestinationLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "download" | "target" | "rel"> {
  link: DestinationLinkTarget;
}

/** Link que sabe abrir um site em outra aba, um e-mail ou um download. */
export const DestinationLink = forwardRef<HTMLAnchorElement, DestinationLinkProps>(
  function DestinationLink({ link, onClick, ...props }, ref) {
    const { url, downloadName, destination } = link;
    const opensNewTab = !downloadName && !url.startsWith("mailto:");

    const trackAndFollow = (event: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      if (downloadName) trackEvent(destination);
      else trackEvent("clique_link_externo", { destino: destination });
    };

    return (
      <a
        ref={ref}
        href={url}
        download={downloadName}
        {...(opensNewTab && { target: "_blank", rel: "noopener noreferrer" })}
        {...props}
        onClick={trackAndFollow}
      />
    );
  },
);
