export type ProjectCategory =
  | "Cloud Architecture"
  | "DevOps"
  | "Backend"
  | "Infrastructure"
  | "Full Stack";

export interface ProjectImage {
  src: string;
  alt: string;
}

export interface ProjectTeam {
  name?: string;
  size: number;
  role: string;
  description: string;
}

export interface ProjectLinks {
  github: string;
  video?: string;
  presentation?: string;
}

export interface Project {
  slug: string;
  title: string;
  /** Nome curto, usado em listas e na cena 3D. */
  shortTitle: string;
  tagline: string;
  periodLabel: string;
  /** Mês no formato AAAA-MM. */
  startDate: string;
  endDate: string;
  status: string;
  category: ProjectCategory;
  isFeatured: boolean;
  /** Resumo que aparece primeiro. */
  summary: string;
  /** Texto completo, com os detalhes técnicos. */
  description: string;
  keyPoints: string[];
  highlights: string[];
  mainTechnologies: string[];
  technologies: string[];
  image: ProjectImage;
  team?: ProjectTeam;
  client?: string;
  links: ProjectLinks;
}

export function belongsToOrganization(project: Project, organization: string): boolean {
  return project.team?.name === organization;
}

export function usesTechnology(project: Project, technologyMatcher: RegExp): boolean {
  return project.mainTechnologies.some((technology) => technologyMatcher.test(technology));
}
