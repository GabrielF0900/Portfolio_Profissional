/** Paradas da seção Certificações, na ordem da visita. */
export const certificationStops = [
  "overview",
  "solutions-architect",
  "cloud-practitioner",
  "restart",
  "in-progress",
  "other-certificates",
] as const;

export type CertificationStop = (typeof certificationStops)[number];
