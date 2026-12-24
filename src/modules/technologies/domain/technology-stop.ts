/** Paradas da seção Tecnologias e Skills, na ordem da visita. */
export const technologyStops = [
  "datacenter",
  "backend-java",
  "distributed-systems",
  "cloud-infrastructure",
  "tools",
  "frontend",
  "skills",
] as const;

export type TechnologyStop = (typeof technologyStops)[number];
