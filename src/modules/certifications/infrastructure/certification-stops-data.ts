const badgeHint = "Clique no selo para abrir a credencial.";

/** Textos curtos das paradas. A versão em texto traz todas as credenciais. */
export const certificationStopsData = {
  overview: {
    title: "Certificações e credenciais",
    description:
      "Credenciais que validam minha base em arquitetura cloud, backend e engenharia de software.",
  },
  solutionsArchitect: {
    title: "AWS Certified Solutions Architect",
    level: "Associate, SAA-C03",
    dateLabel: "Emitida em 25 de março de 2026",
    description:
      "Certificação oficial da Amazon Web Services em arquitetura de soluções, a credencial principal do portfólio.",
    hint: badgeHint,
  },
  cloudPractitioner: {
    title: "AWS Certified Cloud Practitioner",
    level: "Foundational, CLF-C02",
    dateLabel: "Emitida em 25 de fevereiro de 2026",
    description: "Certificação oficial da Amazon Web Services nos fundamentos da nuvem.",
    hint: badgeHint,
  },
  restart: {
    title: "AWS re/Start",
    level: "Amazon Web Services e Escola da Nuvem",
    dateLabel: "Fevereiro e março de 2026",
    description:
      "Programa de 270 horas sobre AWS, inteligência artificial e No Code, com mentoria técnica.",
    complement: "Inclui fundamentos em nuvem, Linux e arquitetura cloud.",
    hint: "Clique no selo ou no certificado para abrir.",
  },
  inProgress: {
    title: "Próximas certificações",
    level: "Em estudo",
    certifications: [
      {
        name: "AWS Certified Developer",
        description: "Associate, DVA-C02. Preparação em andamento pela Escola da Nuvem.",
      },
      {
        name: "AWS Certified Solutions Architect",
        description: "Professional, SAP-C02. Estudos iniciados em março de 2026.",
      },
    ],
  },
  otherCertificates: { title: "Demais certificados" },
} as const;
