import type { TechnologyArea } from "../domain/technology";

export const technologyAreasData: readonly TechnologyArea[] = [
  {
    id: "backend-java",
    name: "Backend Java",
    technologies: [
      { name: "Java", role: "Linguagem principal", projectMatcher: /^java( |$)/i },
      { name: "Spring Boot", role: "Base das APIs", projectMatcher: /^spring boot/i },
      {
        name: "Spring Security",
        role: "Protege as APIs",
        projectMatcher: /^spring security/i,
      },
      { name: "PostgreSQL", role: "Banco de dados", projectMatcher: /postgresql/i },
      { name: "JWT", role: "Identifica quem entra", projectMatcher: /^jwt/i },
    ],
  },
  {
    id: "distributed-systems",
    name: "Sistemas distribuídos",
    technologies: [
      {
        name: "Microsserviços",
        role: "Sistema em partes independentes",
        projectMatcher: /eureka|openfeign/i,
      },
      {
        name: "Netflix Eureka",
        role: "Encontra cada serviço",
        projectMatcher: /eureka/i,
      },
      {
        name: "OpenFeign",
        role: "Conversa entre serviços",
        projectMatcher: /openfeign/i,
      },
      {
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
        name: "AWS",
        role: "Nuvem onde tudo roda",
        projectMatcher: /aws|lambda|cloudfront|ecs/i,
      },
      { name: "Docker", role: "Empacota a aplicação", projectMatcher: /^docker/i },
      {
        name: "Kubernetes",
        role: "Mantém as cópias no ar",
        projectMatcher: /^kubernetes/i,
      },
      { name: "Python", role: "Funções sem servidor", projectMatcher: /^python/i },
    ],
  },
  {
    id: "tools",
    name: "Ferramentas",
    technologies: [
      { name: "Git", role: "Versiona o código" },
      { name: "GitHub", role: "Guarda os projetos" },
      { name: "VS Code", role: "Editor de código" },
      { name: "Postman", role: "Testa APIs" },
      { name: "Insomnia", role: "Testa APIs" },
      { name: "Beekeeper", role: "Consulta bancos" },
      { name: "Jest", role: "Testes automáticos" },
      { name: "Figma", role: "Desenha telas" },
    ],
  },
  {
    id: "frontend",
    name: "Frontend e stack complementar",
    technologies: [
      { name: "Node.js", role: "Servidor", projectMatcher: /^node/i },
      { name: "Nest.js", role: "Backend", projectMatcher: /^nest/i },
      { name: "TypeScript", role: "Linguagem", projectMatcher: /^typescript/i },
      { name: "Prisma", role: "Dados", projectMatcher: /prisma/i },
      { name: "Tailwind CSS", role: "Estilos", projectMatcher: /tailwind/i },
      { name: "JavaScript", role: "Linguagem", projectMatcher: /^javascript/i },
      { name: "HTML5", role: "Estrutura", projectMatcher: /^html/i },
      { name: "CSS3", role: "Aparência", projectMatcher: /^css/i },
      { name: "React", role: "Interfaces", projectMatcher: /^react/i },
    ],
  },
];
