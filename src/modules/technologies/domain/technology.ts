export type TechnologyId =
  | "java"
  | "spring-boot"
  | "spring-security"
  | "postgresql"
  | "jwt"
  | "microservices"
  | "netflix-eureka"
  | "openfeign"
  | "spring-cloud-config"
  | "aws"
  | "docker"
  | "kubernetes"
  | "python"
  | "git"
  | "github"
  | "vs-code"
  | "antigravity"
  | "postman"
  | "insomnia"
  | "beekeeper"
  | "jest"
  | "figma"
  | "nodejs"
  | "nestjs"
  | "typescript"
  | "prisma"
  | "tailwind-css"
  | "javascript"
  | "html"
  | "css"
  | "react";

export type TechnologyAreaId =
  | "backend-java"
  | "distributed-systems"
  | "cloud-infrastructure"
  | "tools"
  | "frontend";

export interface Technology {
  id: TechnologyId;
  name: string;
  role: string;
  /** Reconhece a tecnologia nas listas dos projetos. */
  projectMatcher?: RegExp;
}

export interface TechnologyArea {
  id: TechnologyAreaId;
  name: string;
  technologies: readonly Technology[];
}
