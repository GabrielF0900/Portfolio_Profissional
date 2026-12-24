/** Paradas da seção Projetos, na ordem da visita. */
export const projectStops = [
  "overview",
  "order-pipeline",
  "kubernetes-lab",
  "spring-microservices",
  "safewallet",
  "cityshield",
  "other-projects",
] as const;

export type ProjectStop = (typeof projectStops)[number];
