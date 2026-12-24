import type { Experience } from "../domain/experience";

export const experiencesData: readonly Experience[] = [
  {
    organization: "Neukox",
    role: "Fundador e Líder Técnico",
    periodLabel: "Abril 2025 – Abril 2026, 1 ano como organização",
    projectTeamName: "Neukox",
    paragraphs: [
      "A Neukox começou como uma equipe, que desenvolveu o sistema Chamados entre março e junho de 2024, e virou organização oficial em abril de 2025.",
      "Fundei e liderei tecnicamente a Neukox, definindo arquitetura de software, processos de desenvolvimento e prioridades técnicas da equipe.",
      "Apliquei metodologia ágil (Kanban) para gestão de entregas.",
      "Implementei pipeline de CI/CD com GitHub Actions e Docker, padronizando o processo de deploy.",
      "A base arquitetural que uso hoje em Java, Spring Boot e AWS, com decisões de design, gestão de prioridades técnicas e disciplina de CI/CD, foi consolidada na prática liderando essa equipe.",
    ],
    responsibilities: [
      "Fundação e liderança técnica da organização",
      "Definição de arquitetura e padrões de desenvolvimento",
      "Gestão de equipe e priorização técnica",
      "Implementação de pipeline CI/CD",
    ],
    achievements: [
      "Redução mensurável no tempo de deploy via automação",
      "Aumento de produtividade da equipe com adoção de metodologia ágil",
      "Estabelecimento de cultura de qualidade de código e revisão técnica",
    ],
    technologies: [
      "TypeScript",
      "React",
      "Tailwind CSS",
      "Node.js",
      "PostgreSQL",
      "Express",
      "Docker",
      "JWT",
      "AWS",
      "ORM Prisma",
    ],
    websiteUrl: "https://github.com/Neukox",
  },
  {
    organization: "Plataforma Rumo",
    role: "Projeto de Extensão Universitária",
    periodLabel: "Colégio Estadual Antônio Balbino, 2026, 60 horas",
    paragraphs: [
      "Desenvolvi e apresentei a plataforma educacional Rumo, com 70 guias em seis áreas temáticas, busca, categorias, FAQ, acessibilidade e responsividade.",
      "Participei do diagnóstico de necessidades da escola e de orientações aos estudantes sobre estudos, ENEM, ensino superior, carreira e tecnologia.",
      "O projeto rendeu uma carta de recomendação da escola.",
    ],
    responsibilities: [],
    achievements: [],
    technologies: [],
    hasRecommendationLetter: true,
  },
];
