import type { TechnologyArea } from "../domain/technology";

export const technologyAreasData: readonly TechnologyArea[] = [
  {
    id: "backend-java",
    name: "Backend Java",
    technologies: [
      {
        id: "java",
        name: "Java",
        role: "Linguagem principal",
        projectMatcher: /^java( |$)/i,
      },
      {
        id: "spring-boot",
        name: "Spring Boot",
        role: "Base das APIs",
        projectMatcher: /^spring boot/i,
      },
      {
        id: "spring-security",
        name: "Spring Security",
        role: "Protege as APIs",
        projectMatcher: /^spring security/i,
      },
      {
        id: "postgresql",
        name: "PostgreSQL",
        role: "Banco de dados",
        projectMatcher: /postgresql/i,
      },
      {
        id: "jwt",
        name: "JWT",
        role: "Identifica quem entra",
        projectMatcher: /^jwt/i,
      },
    ],
  },
  {
    id: "distributed-systems",
    name: "Sistemas distribuídos",
    technologies: [
      {
        id: "microservices",
        name: "Microsserviços",
        role: "Sistema em partes independentes",
        projectMatcher: /eureka|openfeign/i,
      },
      {
        id: "netflix-eureka",
        name: "Netflix Eureka",
        role: "Encontra cada serviço",
        projectMatcher: /eureka/i,
      },
      {
        id: "openfeign",
        name: "OpenFeign",
        role: "Conversa entre serviços",
        projectMatcher: /openfeign/i,
      },
      {
        id: "spring-cloud-config",
        name: "Spring Cloud Config",
        role: "Configuração em um só lugar",
        projectMatcher: /cloud config/i,
      },
    ],
  },
  {
    id: "cloud-infrastructure",
    name: "Cloud e infraestrutura",
    technologies: [
      {
        id: "aws",
        name: "AWS",
        role: "Nuvem onde tudo roda",
        projectMatcher: /aws|lambda|cloudfront|ecs/i,
      },
      {
        id: "docker",
        name: "Docker",
        role: "Empacota a aplicação",
        projectMatcher: /^docker/i,
      },
      {
        id: "kubernetes",
        name: "Kubernetes",
        role: "Mantém as cópias no ar",
        projectMatcher: /^kubernetes/i,
      },
      {
        id: "python",
        name: "Python",
        role: "Funções sem servidor",
        projectMatcher: /^python/i,
      },
    ],
  },
  {
    id: "tools",
    name: "Ferramentas",
    technologies: [
      {
        id: "git",
        name: "Git",
        role: "Versiona o código",
      },
      {
        id: "github",
        name: "GitHub",
        role: "Guarda os projetos",
      },
      {
        id: "vs-code",
        name: "VS Code",
        role: "Editor de código",
      },
      {
        id: "antigravity",
        name: "Antigravity",
        role: "Editor com IA",
      },
      {
        id: "postman",
        name: "Postman",
        role: "Testa APIs",
      },
      {
        id: "insomnia",
        name: "Insomnia",
        role: "Testa APIs",
      },
      {
        id: "beekeeper",
        name: "Beekeeper",
        role: "Consulta bancos",
      },
      {
        id: "jest",
        name: "Jest",
        role: "Testes automáticos",
      },
      {
        id: "figma",
        name: "Figma",
        role: "Desenha telas",
      },
    ],
  },
  {
    id: "frontend",
    name: "Frontend e stack complementar",
    technologies: [
      {
        id: "nodejs",
        name: "Node.js",
        role: "Servidor",
        projectMatcher: /^node/i,
      },
      {
        id: "nestjs",
        name: "Nest.js",
        role: "Backend",
        projectMatcher: /^nest/i,
      },
      {
        id: "typescript",
        name: "TypeScript",
        role: "Linguagem",
        projectMatcher: /^typescript/i,
      },
      {
        id: "prisma",
        name: "Prisma",
        role: "Dados",
        projectMatcher: /prisma/i,
      },
      {
        id: "tailwind-css",
        name: "Tailwind CSS",
        role: "Estilos",
        projectMatcher: /tailwind/i,
      },
      {
        id: "javascript",
        name: "JavaScript",
        role: "Linguagem",
        projectMatcher: /^javascript/i,
      },
      {
        id: "html",
        name: "HTML5",
        role: "Estrutura",
        projectMatcher: /^html/i,
      },
      {
        id: "css",
        name: "CSS3",
        role: "Aparência",
        projectMatcher: /^css/i,
      },
      {
        id: "react",
        name: "React",
        role: "Interfaces",
        projectMatcher: /^react/i,
      },
    ],
  },
];
