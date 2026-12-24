"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/shared/analytics/google-analytics";
import { pillClassName } from "./pill-class-name";

interface DownloadLinkProps {
  href: string;
  fileName: string;
  analyticsEvent: string;
  children: ReactNode;
}

export function DownloadLink({ href, fileName, analyticsEvent, children }: DownloadLinkProps) {
  return (
    <a
      href={href}
      download={fileName}
      className={pillClassName("primary")}
      onClick={() => trackEvent(analyticsEvent)}
    >
      {children}
    </a>
  );
}
