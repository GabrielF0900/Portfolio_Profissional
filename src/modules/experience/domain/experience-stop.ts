/** Paradas da seção Experiência, na ordem da visita. */
export const experienceStops = [
  "overview",
  "neukox",
  "deployment",
  "leadership",
  "rumo",
] as const;

export type ExperienceStop = (typeof experienceStops)[number];
