/** Paradas da seção Sobre, na ordem da visita. */
export const aboutStops = [
  "arrival",
  "portrait",
  "cloud-first",
  "attention-to-detail",
  "agile-culture",
  "goal",
] as const;

export type AboutStop = (typeof aboutStops)[number];
