export const GOOGLE_ANALYTICS_ID = "G-EQ2R1WD4VR";

type EventParameters = Record<string, string | number | boolean>;

declare global {
  interface Window {
    gtag?: (command: "event", name: string, parameters?: EventParameters) => void;
  }
}

export function trackEvent(name: string, parameters?: EventParameters): void {
  if (typeof window === "undefined") return;
  window.gtag?.("event", name, parameters);
}
