import type { TechnologyAreaId } from "../domain/technology";

export interface AreaStopText {
  area: TechnologyAreaId;
  title: string;
  tagline: string;
  description: string;
  /** Convida a abrir uma gaveta. Só existe onde há projetos para mostrar. */
  hint?: string;
}

/** Textos curtos das paradas. A versão em texto traz a lista completa. */
export const technologiesOverviewData = {
  title: "Tecnologias e Skills",
  description:
    "Ferramentas e tecnologias que utilizo para criar soluções robustas, escaláveis e seguras.",
};

const PROJECTS_HINT = "Escolha uma gaveta para ver os projetos.";

export const areaStopsData: readonly AreaStopText[] = [
  {
    area: "backend-java",
    title: "Backend Java",
    tagline: "O centro do meu trabalho",
    description: "APIs em Java e Spring Boot, com acesso protegido e dados em PostgreSQL.",
    hint: PROJECTS_HINT,
  },
  {
    area: "distributed-systems",
    title: "Sistemas distribuídos",
    tagline: "Uma aplicação, vários serviços",
    description:
      "Cada serviço cuida de uma parte do sistema, encontra os outros pelo nome e recebe a configuração de um só lugar.",
    hint: PROJECTS_HINT,
  },
  {
    area: "cloud-infrastructure",
    title: "Cloud e infraestrutura",
    tagline: "Onde as aplicações rodam",
    description: "Aplicações empacotadas em contêineres e arquiteturas montadas na AWS.",
    hint: PROJECTS_HINT,
  },
  {
    area: "tools",
    title: "Ferramentas",
    tagline: "O que uso no dia a dia",
    description: "Do primeiro rascunho da tela ao teste da API.",
  },
  {
    area: "frontend",
    title: "Frontend e stack complementar",
    tagline: "Do servidor à tela",
    description:
      "Tecnologias que completam o backend em Java e permitem entregar um sistema inteiro.",
    hint: PROJECTS_HINT,
  },
];

export const skillsStopData = {
  title: "Meu modo de operar",
  belief: "Acredito que tecnologia transforma quando pessoas trabalham bem juntas.",
  practice:
    "Por isso, minhas habilidades interpessoais potencializam cada linha de código, cada decisão técnica e cada entrega.",
};
