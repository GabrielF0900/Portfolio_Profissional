import type { Profile } from "../domain/profile";

export const profileData: Profile = {
  fullName: "Gabriel Falcão da Cruz",
  displayName: "Gabriel Falcão",
  headline: "Eu construo o que acontece depois do clique.",
  positioning: "Engenharia de Software, Arquitetura Cloud e IA Aplicada.",
  role: "Desenvolvedor Backend Java | Spring Boot | AWS Solutions Architect Associate (SAA-C03).",
  biography: [
    "Construo sistemas backend robustos, seguros e escaláveis com Java 21 e Spring Boot, aplicando embasamento em arquitetura AWS desde a primeira linha de código.",
    "Tenho também experiência prática em Node.js/TypeScript como stack complementar.",
  ],
  highlightedTerms: ["Java 21", "Spring Boot", "Node.js/TypeScript"],
  strengths: [
    {
      title: "Visão Cloud-First",
      description:
        "Certificado AWS Solutions Architect – Associate (SAA-C03) e Cloud Practitioner (CLF-C02); foco em robustez, segurança e custo.",
    },
    {
      title: "Atenção a detalhe como vantagem competitiva",
      description:
        "Autismo convertido em hiperfoco analítico, rigor em revisão de código, identificação de vulnerabilidades e integridade de sistemas complexos.",
    },
    {
      title: "Cultura Ágil e Documentação",
      description:
        "Scrum Fundamentals, uso de Kanban e valorização de documentação clara para facilitar manutenção e escalabilidade.",
    },
  ],
  goal: "Primeira posição como Desenvolvedor Backend Java Júnior.",
  photo: {
    src: "/images/profile/gabriel-falcao.webp",
    alt: "Retrato de Gabriel Falcão",
    width: 1122,
    height: 1402,
  },
  resume: {
    url: "/documents/curriculo-gabriel-falcao.pdf",
    fileName: "CV_GabrielFalcaoDaCruzBackend.pdf",
  },
};
