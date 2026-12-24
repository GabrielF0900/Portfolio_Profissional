export interface Technology {
  name: string;
  role: string;
  /** Reconhece a tecnologia nas listas dos projetos. */
  projectMatcher?: RegExp;
}

export interface TechnologyArea {
  id: "backend-java" | "distributed-systems" | "cloud-infrastructure" | "tools" | "frontend";
  name: string;
  technologies: Technology[];
}
